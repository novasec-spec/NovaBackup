import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { database, ref, set, get, child } from '../firebase/config';

// Generate Voter ID
const generateVoterId = () => {
  const year = new Date().getFullYear();
  const count = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');

  return `VTR${year}${count}`;
};

// Check if ID already exists
const checkIdNumberExists = async (idNumber) => {
  const dbRef = ref(database);
  const snapshot = await get(child(dbRef, `voters/${idNumber}`));
  return snapshot.exists();
};

const RegisterVoter = () => {
  const [serverMessage, setServerMessage] = useState({
    type: '',
    text: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm();

  const password = watch('password');

  // SIMPLE password strength checker
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: '', color: '' };

    if (pwd.length < 4) {
      return { label: 'Weak', color: '#e74c3c' };
    }

    if (pwd.length < 8) {
      return { label: 'Medium', color: '#f39c12' };
    }

    return { label: 'Strong', color: '#27ae60' };
  };

  const strength = getPasswordStrength(password);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setServerMessage({ type: '', text: '' });

    try {
      // Check duplicate ID
      const exists = await checkIdNumberExists(data.idNumber);

      if (exists) {
        setServerMessage({
          type: 'error',
          text: 'ID Number already registered!',
        });

        setIsSubmitting(false);
        return;
      }

      const newVoter = {
        idNumber: data.idNumber,
        phoneNumber: data.phoneNumber,
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        voterId: generateVoterId(),
        isVerified: false,
        loginCount: 0,
        registeredAt: new Date().toISOString(),
      };

      await set(ref(database, `voters/${data.idNumber}`), newVoter);

      setServerMessage({
        type: 'success',
        text: `Voter registered successfully! Voter ID: ${newVoter.voterId}`,
      });

      reset();
    } catch (error) {
      console.error('Registration error:', error);

      setServerMessage({
        type: 'error',
        text: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2>🗳️ Voter Registration</h2>
          <p>Register new voter to the system</p>
        </div>

        {serverMessage.text && (
          <div
            style={{
              ...styles.message,
              ...(serverMessage.type === 'success'
                ? styles.success
                : styles.error),
            }}
          >
            {serverMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* FULL NAME */}
          <div style={styles.formGroup}>
            <label>Full Name *</label>

            <input
              type="text"
              placeholder="Enter full name"
              {...register('fullName', {
                required: 'Full name is required',
              })}
              style={styles.input}
            />

            {errors.fullName && (
              <span style={styles.errorMessage}>
                {errors.fullName.message}
              </span>
            )}
          </div>

          {/* ID NUMBER */}
          <div style={styles.formGroup}>
            <label>ID Number *</label>

            <input
              type="text"
              placeholder="Enter ID Number"
              {...register('idNumber', {
                required: 'ID Number is required',
              })}
              style={styles.input}
            />

            {errors.idNumber && (
              <span style={styles.errorMessage}>
                {errors.idNumber.message}
              </span>
            )}
          </div>

          {/* PHONE NUMBER */}
          <div style={styles.formGroup}>
            <label>Phone Number *</label>

            <input
              type="tel"
              placeholder="0712345678"
              {...register('phoneNumber', {
                required: 'Phone number is required',
              })}
              style={styles.input}
            />

            {errors.phoneNumber && (
              <span style={styles.errorMessage}>
                {errors.phoneNumber.message}
              </span>
            )}
          </div>

          {/* EMAIL */}
          <div style={styles.formGroup}>
            <label>Email *</label>

            <input
              type="email"
              placeholder="email@example.com"
              {...register('email', {
                required: 'Email is required',
              })}
              style={styles.input}
            />

            {errors.email && (
              <span style={styles.errorMessage}>
                {errors.email.message}
              </span>
            )}
          </div>

          {/* PASSWORD */}
          <div style={styles.formGroup}>
            <label>Password *</label>

            <input
              type="password"
              placeholder="Create password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 4,
                  message: 'Password must be at least 4 characters',
                },
              })}
              style={styles.input}
            />

            {errors.password && (
              <span style={styles.errorMessage}>
                {errors.password.message}
              </span>
            )}

            {password && (
              <div style={styles.strengthContainer}>
                <div style={styles.strengthBarContainer}>
                  <div
                    style={{
                      ...styles.strengthBar,
                      width:
                        strength.label === 'Weak'
                          ? '30%'
                          : strength.label === 'Medium'
                          ? '60%'
                          : '100%',
                      backgroundColor: strength.color,
                    }}
                  />
                </div>

                <span
                  style={{
                    color: strength.color,
                    fontSize: '12px',
                  }}
                >
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={styles.button}
          >
            {isSubmitting ? 'Registering...' : 'Register Voter'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '500px',
    margin: '40px auto',
    padding: '20px',
  },

  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },

  header: {
    textAlign: 'center',
    marginBottom: '25px',
  },

  formGroup: {
    marginBottom: '20px',
  },

  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    marginTop: '5px',
  },

  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '10px',
  },

  errorMessage: {
    color: '#e74c3c',
    fontSize: '12px',
    marginTop: '5px',
    display: 'block',
  },

  message: {
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '20px',
    textAlign: 'center',
  },

  success: {
    backgroundColor: '#d4edda',
    color: '#155724',
    border: '1px solid #c3e6cb',
  },

  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    border: '1px solid #f5c6cb',
  },

  strengthContainer: {
    marginTop: '8px',
  },

  strengthBarContainer: {
    height: '4px',
    backgroundColor: '#e0e0e0',
    borderRadius: '2px',
    overflow: 'hidden',
    marginBottom: '5px',
  },

  strengthBar: {
    height: '100%',
    transition: 'width 0.3s',
  },
};

export default RegisterVoter;
