import React from 'react';
// import { useHistory } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
// import { useAuth } from 'contexts/auth'; // Importa o contexto de autenticação
import { Button, TextField, FormHelperText, Grid } from '@mui/material';
import { useAuth } from 'contexts/auth-reducer/auth.jsx';
// import { useAuth } from 'contexts/auth-reducer/auth';


export default function AuthLogin() {
  const { login } = useAuth();
  // const history = useHistory();

  const handleLogin = async (email, password) => {
    await login(email, password);
    // history.push('/dashboard'); // Redireciona para o dashboard após o login
  };

  return (
    <Formik
      initialValues={{ email: '', password: '', submit: null }}
      validationSchema={Yup.object().shape({
        email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
        password: Yup.string().max(255).required('Password is required')
      })}
      onSubmit={async (values, { setErrors, setSubmitting }) => {
        try {
          await handleLogin(values.email, values.password);
        } catch (error) {
          setSubmitting(false);
          setErrors({ submit: 'Invalid email or password' });
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                name="email"
                error={Boolean(touched.email && errors.email)}
                helperText={touched.email && errors.email}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                name="password"
                error={Boolean(touched.password && errors.password)}
                helperText={touched.password && errors.password}
              />
            </Grid>
            {errors.submit && (
              <Grid item xs={12}>
                <FormHelperText error>{errors.submit}</FormHelperText>
              </Grid>
            )}
            <Grid item xs={12}>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
              >
                Login
              </Button>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );
}
