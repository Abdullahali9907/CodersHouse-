// import React, { useState } from 'react';
// import Card from '../../../../components/shared/Card/Card';
// import Button from '../../../../components/shared/Button/Button';
// import TextInput from '../../../../components/shared/TextInput/TextInput';
// import styles from '../StepPhoneEmail.module.css';

// const Email = ({ onNext }) => {
//     const [email, setEmail] = useState('');
//     return (
//         <Card title="Enter your email id" icon="email-emoji">
//             <TextInput
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//             />
//             <div>
//                 <div className={styles.actionButtonWrap}>
//                     {/* <Button text="Next" onClick={onNext} /> */}
//                     <Button
//     text="Next"
//     onClick={() =>
//         onNext({

//             type: 'email',

//             email
//         })
//     }
// />
//                 </div>
//                 <p className={styles.bottomParagraph}>
//                     By entering your number, you’re agreeing to our Terms of
//                     Service and Privacy Policy. Thanks!
//                 </p>
//             </div>
//         </Card>
//     );
// };

// export default Email;


// New Email.jsx Logic for email otp

// import React, { useState } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import Card from '../../../../components/shared/Card/Card';
import Button from '../../../../components/shared/Button/Button';
import TextInput from '../../../../components/shared/TextInput/TextInput';
import styles from '../StepPhoneEmail.module.css';

import { sendOtp } from '../../../../http/index';

import { useDispatch } from 'react-redux';

import { setOtp } from '../../../../store/authSlice';


const Email = ({ onNext }) => {

    const [email, setEmail] = useState('');

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState('');

    const dispatch = useDispatch();
    const isMountedRef = useRef(true);
    useEffect(() => {

    isMountedRef.current = true;

    return () => {

        isMountedRef.current = false;
    };

}, []);

    const submit = async () => {

        setError('');

        if (!email) {

            // setError('Please enter email');
            if (isMountedRef.current) {

    setError('Please enter email');
}

            return;
        }

        try {

            if (isMountedRef.current) {

    setLoading(true);
}

            const res = await sendOtp({

                type: 'email',

                email
            });

            const data = res?.data ?? res;

            if (data && data.hash) {

            dispatch(

    setOtp({

        phone: data.email,

        hash: data.hash
    })
);

                // onNext();
                if (isMountedRef.current) {

    onNext();
}

                return;
            }

            // setError(data?.message || 'Unexpected response');
            if (isMountedRef.current) {

    setError(data?.message || 'Unexpected response');
}

        } catch (err) {

            // setError(err?.message || 'Failed to send OTP');
            if (isMountedRef.current) {

    setError(err?.message || 'Failed to send OTP');
}

        } finally {

            // setLoading(false);
            if (isMountedRef.current) {

    setLoading(false);
}
        }
    };

    return (

        <Card title="Enter your email id" icon="email-emoji">

            <TextInput
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <div>

                <div className={styles.actionButtonWrap}>

                    <Button
                        text={loading ? 'Sending...' : 'Next'}
                        onClick={submit}
                        disabled={loading}
                    />

                </div>

                {error && (
                    <p style={{ color: 'red', marginTop: 10 }}>
                        {error}
                    </p>
                )}

                <p className={styles.bottomParagraph}>
                    By entering your number, you’re agreeing to our Terms of
                    Service and Privacy Policy. Thanks!
                </p>

            </div>

        </Card>
    );
};

export default Email;