const emailService = require('../services/email-service');
// const twilioService = require('../services/sms-service');
const otpService = require("../services/otp-service");
const hashService = require("../services/hash-service");
const userService = require("../services/user-service");
const tokenService = require("../services/token-service");
const UserDto = require("../dtos/user-dto");

class AuthController {
  // Old Logic for OTP Verification
  // async sendOtp(req, res) {
  //   const { phone } = req.body;
  //   if (!phone) {
  //     res.status(400).json({ message: "Phone field is required!" });
  //   }

  //   const otp = await otpService.generateOtp();
  //   // const otp = 7777;

  //   const ttl = 1000 * 60 * 2; // 2 min
  //   const expires = Date.now() + ttl;
  //   const data = `${phone}.${otp}.${expires}`;
  //   const hash = hashService.hashOtp(data);

  //   // send OTP
  //   try {
  //     await otpService.sendBySms(phone, otp);
  //     res.json({
  //       hash: `${hash}.${expires}`,
  //       phone,
  //     });
  //   } catch (err) {
  //     console.log(err);
  //     res.status(500).json({ message: "message sending failed" });
  //   }
  // }

  // New Auth for Both OTP & Email 

  async sendOtp(req, res) {

    const { phone, email, type } = req.body;

    // generate otp
    // const otp = Math.floor(100000 + Math.random() * 900000);
    const otp = await otpService.generateOtp();

    // HASH OTP
    const ttl = 1000 * 60 * 2;

    const expires = Date.now() + ttl;

    // let data;
    const data = `${phone || email}.${otp}.${expires}`;

    const hash = hashService.hashOtp(data);

    // =========================
    // PHONE OTP
    // =========================
    if (type === 'phone') {

        // data = `${phone}.${otp}.${expires}`;

        await otpService.sendBySms(phone, otp);
         return res.json({
            hash: `${hash}.${expires}`,
            phone
        });

        // return res.json({
        //     success: true,
        //     message: 'OTP sent to phone',
        //     otp,
        //     phone
        // });
    //     const hash = hashService.hashOtp(data);
    //     return res.json({

    // hash: `${hash}.${expires}`,

    // phone
// });
 }

    // =========================
    // EMAIL OTP
    // =========================
    if (type === 'email') {

        // data = `${email}.${otp}.${expires}`;

        await emailService.sendOtp(email, otp);
         return res.json({
            hash: `${hash}.${expires}`,
            email
        });

        // return res.json({
        //     success: true,
        //     message: 'OTP sent to email',
        //     otp,
        //     email
        // });
    //     const hash = hashService.hashOtp(data);
    //     return res.json({

    // hash: `${hash}.${expires}`,

    // email
// });

// global.emailOtp = otp;

// return res.json({

//     hash: `${hash}.${expires}`,

//     email
// });
    }

    return res.status(400).json({
        message: 'Invalid verification type'
    });
}

async resendOtp(req, res) {

    const { phone, email, type } = req.body;

    // const otp = await otpService.generateOtp();
    const otp = Math.floor(100000 + Math.random() * 900000);

    const ttl = 1000 * 60 * 2;

    const expires = Date.now() + ttl;

    const data = `${phone || email}.${otp}.${expires}`;

    const hash = hashService.hashOtp(data);

    try {

        if (type === 'phone') {

            await otpService.sendBySms(phone, otp);

            return res.json({

                hash: `${hash}.${expires}`,

                phone
            });
        }

        if (type === 'email') {

            await emailService.sendOtp(email, otp);

            return res.json({

                hash: `${hash}.${expires}`,

                email
            });
        }

        return res.status(400).json({

            message: 'Invalid type'
        });

    } catch (err) {

        console.log(err);

        return res.status(500).json({

            message: 'Failed to resend OTP'
        });
    }
}



  async verifyOtp(req, res) {
    const { otp, hash, phone, email, type } = req.body;


   if (!otp || !hash || (!phone && !email)) {

  return res.status(400).json({

    message: "All fields are required!"
  });
}

    const [hashedOtp, expires] = hash.split(".");
    if (Date.now() > +expires) {

  return res.status(400).json({

    message: "OTP expired!"
  });
}

    const data = `${phone || email}.${otp}.${expires}`;
    const isValid = otpService.verifyOtp(hashedOtp, data);
   if (!isValid) {

  return res.status(400).json({

    message: "Invalid OTP"
  });
}
    let user;
    try {
      user = await userService.findUser({

    phone: phone || undefined,

    email: email || undefined
});
      if (!user) {
        user = await userService.createUser({

    phone,

    email
});
      }
    } catch (err) {
      console.log(err);
      return res.status(500).json({

   message: "Db error"
});
    }

    const { accessToken, refreshToken } = tokenService.generateTokens({
      _id: user._id,
      activated: false,
    });

    await tokenService.storeRefreshToken(refreshToken, user._id);

    const cookieOptions = {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: "lax", // use 'none' + secure:true for cross-site in production with HTTPS
      // secure: true, // enable in production when using HTTPS
    };

    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.cookie("accessToken", accessToken, cookieOptions);

    const userDto = new UserDto(user);
    res.json({ user: userDto, auth: true });
  }

  async refresh(req, res) {
    // get refresh token from cookie
    const { refreshToken: refreshTokenFromCookie } = req.cookies;
    // check if token is valid
    let userData;
    try {
      userData = await tokenService.verifyRefreshToken(refreshTokenFromCookie);
    } catch (err) {
      return res.status(401).json({ message: "Invalid Token" });
    }
    // Check if token is in db
    try {
      const token = await tokenService.findRefreshToken(
        userData._id,
        refreshTokenFromCookie
      );
      if (!token) {
        return res.status(401).json({ message: "Invalid token" });
      }
    } catch (err) {
      return res.status(500).json({ message: "Internal error" });
    }
    // check if valid user
    const user = await userService.findUser({ _id: userData._id });
    if (!user) {
      return res.status(404).json({ message: "No user" });
    }
    // Generate new tokens
    const { refreshToken, accessToken } = tokenService.generateTokens({
      _id: userData._id,
    });

    // Update refresh token
    try {
      await tokenService.updateRefreshToken(userData._id, refreshToken);
    } catch (err) {
      return res.status(500).json({ message: "Internal error" });
    }
    // put in cookie
    res.cookie("refreshToken", refreshToken, {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true,
    });

    res.cookie("accessToken", accessToken, {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true,
    });
    // response
    const userDto = new UserDto(user);
    res.json({ user: userDto, auth: true });
  }

  async logout(req, res) {
    const { refreshToken } = req.cookies;
    // delete refresh token from db
    await tokenService.removeToken(refreshToken);
    // delete cookies
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    res.json({ user: null, auth: false });
  }
}

module.exports = new AuthController();
