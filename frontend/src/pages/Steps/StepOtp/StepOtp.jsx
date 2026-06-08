import React, { useState, useEffect } from "react";
import Card from "../../../components/shared/Card/Card";
import TextInput from "../../../components/shared/TextInput/TextInput";
import Button from "../../../components/shared/Button/Button";
import styles from "./StepOtp.module.css";
// import { setOtp } from "../../../store/authSlice";
import { setAuth } from "../../../store/authSlice";
import { sendOtp } from '../../../http';
import { verifyOtp } from "../../../http";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";

const StepOtp = () => {
  // Otp Expiry logic starts here
  const [timeLeft, setTimeLeft] = useState(120);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);
  // Ends here
//   Otp resend function starts here 
const resend = async () => {

    try {

        const response = await sendOtp({

            type: phone.includes('@') ? 'email' : 'phone',

            [phone.includes('@') ? 'email' : 'phone']: phone
        });

        console.log(response);

      dispatch({

    type: 'auth/setOtp',

    payload: {

        phone: phone,

        hash: response.data.hash
    }
});

        setTimeLeft(120);

        alert('OTP Resent');

    } catch (err) {

        console.log(err);
    }
};
//   Otp resend function ends here 
  const [otp, setOtp] = useState("");
  const dispatch = useDispatch();
  const { phone, hash } = useSelector((state) => state.auth.otp);
async function submit() {

    if (timeLeft <= 0) {

        alert("OTP expired");

        return;
    }

    if (!otp || !phone || !hash) return;

    try {

        const payload = {

            otp,

            hash,

            phone: phone.includes('@') ? undefined : phone,

            email: phone.includes('@') ? phone : undefined
        };

        const response = await verifyOtp(payload);

        dispatch(
            setAuth({
                user: response.data.user,
                auth: response.data.auth

        }));

    } catch (err) {

        console.log(err);
    }
}
  return (
    <>
      <div className={styles.cardWrapper}>
        <Card title="Enter the code we just texted you" icon="lock-emoji">
          <TextInput value={otp} onChange={(e) => setOtp(e.target.value)} />
         <br />
          <p>
            OTP expires in: 
            {Math.floor(timeLeft / 60)}:
            {(timeLeft % 60).toString().padStart(2, "0")}
            <br />
            <button onClick={resend}>
    Resend OTP
</button>
          </p>
          
          <div className={styles.actionButtonWrap}>
            <Button onClick={submit} text="Next" />
          </div>
          <p className={styles.bottomParagraph}>
            By entering your number, you’re agreeing to our Terms of Service and
            Privacy Policy. Thanks!
          </p>
        </Card>
      </div>
    </>
  );
};

export default StepOtp;
