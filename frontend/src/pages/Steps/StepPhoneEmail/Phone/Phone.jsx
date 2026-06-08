// // import React, { useState } from 'react';
// // import Card from '../../../../components/shared/Card/Card';
// // import Button from '../../../../components/shared/Button/Button';
// // import TextInput from '../../../../components/shared/TextInput/TextInput';
// // import styles from '../StepPhoneEmail.module.css';
// // import { sendOtp } from '../../../../http/index';
// // import { useDispatch } from 'react-redux';
// // import { setOtp } from '../../../../store/authSlice';

// // const Phone = ({ onNext }) => {
// //     const [phoneNumber, setPhoneNumber] = useState('');
// //     const dispatch = useDispatch();

// //     async function submit() {
// //         if (!phoneNumber) return;
// //         const { data } = await sendOtp({ phone: phoneNumber });
// //         console.log(data);
// //         dispatch(setOtp({ phone: data.phone, hash: data.hash }));
// //         onNext();
// //     }

// //     return (
// //         <Card title="Enter you phone number" icon="phone">
// //             <TextInput
// //                 value={phoneNumber}
// //                 onChange={(e) => setPhoneNumber(e.target.value)}
// //             />
// //             <div>
// //                 <div className={styles.actionButtonWrap}>
// //                     <Button text="Next" onClick={submit} />
// //                 </div>
// //                 <p className={styles.bottomParagraph}>
// //                     By entering your number, you’re agreeing to our Terms of
// //                     Service and Privacy Policy. Thanks!
// //                 </p>
// //             </div>
// //         </Card>
// //     );
// // };

// // export default Phone;

// import React, { useState } from 'react';
// import Card from '../../../../components/shared/Card/Card';
// import Button from '../../../../components/shared/Button/Button';
// import TextInput from '../../../../components/shared/TextInput/TextInput';
// import styles from '../StepPhoneEmail.module.css';
// import { sendOtp } from '../../../../http/index';
// import { useDispatch } from 'react-redux';
// import { setOtp } from '../../../../store/authSlice';

// const Phone = ({ onNext }) => {
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const dispatch = useDispatch();

//   const submit = async () => {
//     setError('');
//     if (!phoneNumber || phoneNumber.trim().length < 6) {
//       setError('Please enter a valid phone number (e.g. +91XXXXXXXXXX).');
//       return;
//     }

//     setLoading(true);
//     try {
//       // sendOtp should return an axios response: { data: { phone, hash } }
//       const res = await sendOtp({ phone: phoneNumber });

//       if (!res || !res.data) {
//         throw new Error('No response from server');
//       }

//       const { phone, hash } = res.data;

//       if (phone && hash) {
//         dispatch(setOtp({ phone, hash }));
//         onNext();
//       } else {
//         // server returned something unexpected
//         setError(res.data.message || 'Failed to send OTP. Please try again.');
//       }
//     } catch (err) {
//       // err may be network error or axios error — handle safely
//       const message =
//         err?.response?.data?.message || // server-sent message
//         err?.message || // general JS/axios message
//         'Network error. Please try again.';

//       console.error('sendOtp error:', {
//         message: err?.message,
//         status: err?.response?.status,
//         body: err?.response?.data,
//       });

//       setError(String(message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Card title="Enter your phone number" icon="phone">
//       <TextInput
//         value={phoneNumber}
//         onChange={(e) => setPhoneNumber(e.target.value)}
//         placeholder="+91XXXXXXXXXX"
//       />
//       <div>
//         <div className={styles.actionButtonWrap}>
//           <Button text={loading ? 'Sending...' : 'Next'} onClick={submit} disabled={loading} />
//         </div>

//         {error && (
//           <p style={{ color: 'red', marginTop: 10 }}>
//             {error}
//           </p>
//         )}

//         <p className={styles.bottomParagraph}>
//           By entering your number, you’re agreeing to our Terms of Service and Privacy Policy. Thanks!
//         </p>
//       </div>
//     </Card>
//   );
// };

// export default Phone;

import React, { useState, useRef, useEffect } from "react";
import Card from "../../../../components/shared/Card/Card";
import Button from "../../../../components/shared/Button/Button";
import TextInput from "../../../../components/shared/TextInput/TextInput";
import styles from "../StepPhoneEmail.module.css";
import { sendOtp } from "../../../../http/index";
import { useDispatch } from "react-redux";
import { setOtp } from "../../../../store/authSlice";

const Phone = ({ onNext }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  // refs for mount state and abort controller
  const isMountedRef = useRef(true);
  const abortRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // abort any in-flight request when component unmounts
      if (abortRef.current) {
        try {
          abortRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Helper: normalize various local phone formats into E.164-ish strings
  function formatPhone(input) {
    if (!input) return "";
    let s = String(input).trim();

    // Remove spaces, dashes, parentheses, letters
    s = s.replace(/[^0-9+]/g, "");

    // If already starts with + and digits, assume OK
    if (s.startsWith("+")) return s;

    // Remove leading zeros
    s = s.replace(/^0+/, "");

    // 10-digit Indian mobile numbers (starting with 6-9) -> add +91
    if (/^[6-9]\d{9}$/.test(s)) {
      return `+91${s}`;
    }

    // If user provided country code without + (like 9198xxxxxxx)
    if (/^\d{11,14}$/.test(s)) {
      return `+${s}`;
    }

    // Fallback: return cleaned string (will be rejected by validation)
    return s;
  }

  const submit = async (e) => {
    e && e.preventDefault();
    if (!isMountedRef.current) return;

    setError("");

    const normalized = formatPhone(phoneNumber);

    // Validate minimal E.164 format: + followed by 8-15 digits
    if (!normalized || !/^\+\d{8,15}$/.test(normalized)) {
      if (isMountedRef.current)
        setError("Please enter a valid phone number (e.g. +91XXXXXXXXXX).");
      return;
    }

    // Abort previous request if still running
    if (abortRef.current) {
      try {
        abortRef.current.abort();
      } catch (err) {
        // ignore
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;

    if (isMountedRef.current) setLoading(true);

    try {
      // sendOtp may accept a signal as second arg (safePost updated to forward signal)
      // const res = await sendOtp({ phone: normalized }, controller.signal);
      const res = await sendOtp(
        {
          type: "phone",

          phone: normalized,
        },
        controller.signal,
      );
      const data = res?.data ?? res;

      if (data && data.phone && data.hash) {
        if (isMountedRef.current) {
          dispatch(setOtp({ phone: data.phone, hash: data.hash }));
          onNext();
        }
        return;
      }

      const message = data?.message || "Unexpected server response.";
      if (isMountedRef.current) setError(String(message));
      console.warn("Unexpected send-otp response shape:", data);
    } catch (err) {
      // ignore abort errors
      if (err && err.name === "AbortError") {
        console.log("sendOtp request aborted");
        return;
      }

      const message =
        err?.body?.message || // server message in normalized body
        err?.message || // generic error message
        "Network error. Please try again.";

      console.error("sendOtp error:", {
        message: err?.message,
        status: err?.status,
        body: err?.body,
        raw: err?.raw,
      });

      if (isMountedRef.current) setError(String(message));
    } finally {
      // Only clear loading if this controller is still the active one
      if (isMountedRef.current && abortRef.current === controller)
        setLoading(false);
    }
  };

  return (
    <Card title="Enter your phone number" icon="phone">
      <TextInput
        value={phoneNumber}
        onChange={(e) => setPhoneNumber(e.target.value)}
        placeholder="+91XXXXXXXXXX"
      />
      <div>
        <div className={styles.actionButtonWrap}>
          <Button
            text={loading ? "Sending..." : "Next"}
            onClick={submit}
            disabled={loading}
          />
        </div>

        {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}

        <p className={styles.bottomParagraph}>
          By entering your number, you’re agreeing to our Terms of Service and
          Privacy Policy. Thanks!
        </p>
      </div>
    </Card>
  );
};

export default Phone;
