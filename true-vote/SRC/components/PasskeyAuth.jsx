import axios from "axios";

import {
  startRegistration,
  startAuthentication
} from "@simplewebauthn/browser";

export default function PasskeyAuth({ email }) {

  const registerPasskey = async () => {

    try {

      const optionsRes = await axios.post(
        "http://localhost:5000/api/webauthn/register/options",
        { email }
      );

      const credential = await startRegistration(
        optionsRes.data
      );

      const verifyRes = await axios.post(
        "http://localhost:5000/api/webauthn/register/verify",
        {
          email,
          credential
        }
      );

      alert(verifyRes.data.message);

    } catch (err) {
      console.error(err);
    }
  };

  const loginPasskey = async () => {

    try {

      const optionsRes = await axios.post(
        "http://localhost:5000/api/webauthn/login/options",
        { email }
      );

      const credential = await startAuthentication(
        optionsRes.data
      );

      const verifyRes = await axios.post(
        "http://localhost:5000/api/webauthn/login/verify",
        {
          email,
          credential
        }
      );

      alert(verifyRes.data.message);

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>

      <button onClick={registerPasskey}>
        Register Passkey
      </button>

      <button onClick={loginPasskey}>
        Login With Passkey
      </button>

    </div>
  );
}
