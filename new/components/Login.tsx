import ChangePassword from 'app/pages/common/profile/components/ChangePassword'
import clsx from 'clsx'
import {getTenantCustomDomain} from 'common/HelperFunctions'
import {USER_TYPES} from 'common/constants'
import {calculateErrorMessage} from 'common/helpers'
import {useFormik} from 'formik'
import {useState} from 'react'
import {OverlayTrigger, Tooltip} from 'react-bootstrap'
import {shallowEqual, useDispatch, useSelector} from 'react-redux'
import {Link} from 'react-router'
import {toast} from 'react-toastify'
import {MainReducer, RootState} from 'setup'
import {REDUX_SAVE_LOGIN_INFO} from 'setup/redux/Actions/SignIn/ActionTypes/ReduxActionTypes'
import {login, verifyLoginCredentials} from 'setup/redux/Actions/SignIn/login'
import * as Yup from 'yup'

import MultiFactorAuth from '../../modals/MultiFactorAuth'

const loginSchema = Yup.object().shape({
  email: Yup.string().min(3).max(50).required().label('Email/Username'),
  password: Yup.string()
    .min(3, 'Minimum 3 symbols')
    .max(50, 'Maximum 50 symbols')
    .required('Password is required'),
})

const initialValues = {
  email: '',
  password: '',
}

const userDetailInitialValue = {
  userType: '',
  userEmail: '',
  userId: '',
  userPassword: '',
}

/*
  Formik+YUP+Typescript:
  https://jaredpalmer.com/formik/docs/tutorial#getfieldprops
  https://medium.com/@maurice.de.beijer/yup-validation-and-typescript-and-formik-6c342578a20e
*/

export function Login() {
  const dispatch = useDispatch()

  const generalSettings = useSelector<RootState>(
    ({mainReducer}) => mainReducer.generalSettings,
    shallowEqual
  ) as MainReducer['generalSettings']

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showMfaModal, setShowMfaModal] = useState(false)
  const [userDetails, setUserDetails] = useState(userDetailInitialValue)
  const [changePassword, setChangePassword] = useState<any>(null)

  function onModalError(message: string) {
    setShowMfaModal(false)
    toast.error(message)
  }

  const proceedLogin = (
    email: string,
    password: string,
    setSubmitting?: (isSubmitting: boolean) => void,
    setStatus?: (status: string) => void
  ) => {
    dispatch(
      login(
        email,
        password,
        (res) => {
          const {userType, accessToken, promptChangePassword} = res.result

          if (promptChangePassword) {
            setChangePassword(res)
            return
          }

          if ([USER_TYPES.STUDENT, USER_TYPES.PARENT].includes(userType)) {
            window.location.replace(`//${getTenantCustomDomain()}?rauth_token=${accessToken}`)
          } else {
            setLoading(false)
            if (setSubmitting) setSubmitting(false)
          }
        },
        (res) => {
          const message = res?.message ?? 'Invalid username or password'
          if (setStatus) setStatus(message)
          setLoading(false)
          if (setSubmitting) setSubmitting(false)
        }
      )
    )
  }

  const formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: async (values, {setStatus, setSubmitting}) => {
      setLoading(true)
      setSubmitting(true)
      setStatus('')

      const onFailure = (err: any) => {
        setStatus(calculateErrorMessage(err, 'Invalid username or password'))
        setLoading(false)
        setSubmitting(false)
      }

      setTimeout(() => {
        dispatch(
          verifyLoginCredentials(
            values.email,
            values.password,
            (res) => {
              const {userType, userEmailVerified, enforceMfa} = res.result

              if (enforceMfa && [USER_TYPES.ADMIN].includes(userType) && userEmailVerified) {
                setUserDetails({...res.result, userPassword: values.password})
                setShowMfaModal(true)
                setLoading(false)
                setSubmitting(false)
              } else {
                proceedLogin(values.email, values.password, setSubmitting, setStatus)
              }
            },
            onFailure
          )
        )
      }, 1000)
    },
  })

  if (showMfaModal) {
    return (
      <MultiFactorAuth
        showModal={showMfaModal}
        closeModal={() => setShowMfaModal(false)}
        userDetails={userDetails}
        onModalError={onModalError}
        proceedLogin={proceedLogin}
        setSubmitting={formik?.setSubmitting}
        setStatus={formik?.setStatus}
      />
    )
  }

  if (changePassword) {
    return (
      <ChangePassword
        callback={() => {
          const payload = JSON.parse(JSON.stringify(changePassword))
          payload.result.promptChangePassword = false
          dispatch({
            type: REDUX_SAVE_LOGIN_INFO,
            payload,
          })
          setChangePassword(null)

          const {userType, accessToken} = changePassword

          if ([USER_TYPES.STUDENT, USER_TYPES.PARENT].includes(userType)) {
            window.location.replace(`//${getTenantCustomDomain()}?rauth_token=${accessToken}`)
          } else {
            setLoading(false)
          }
        }}
      />
    )
  }

  return (
    <form
      className='form w-100'
      onSubmit={formik.handleSubmit}
      noValidate
      id='kt_login_signin_form'
    >
      {/* begin::Heading */}
      <div className='text-center mb-11'>
        <h1 className='text-gray-900 fw-bolder mb-3'>Sign In</h1>
        {generalSettings?.tenantName && (
          <div className='text-gray-500 fw-semibold fs-6'>{generalSettings.tenantName}</div>
        )}
      </div>
      {/* begin::Heading */}

      {formik.status && (
        <div className='mb-lg-15 alert alert-danger'>
          <div className='alert-text font-weight-bold'>{formik.status}</div>
        </div>
      )}

      {/* begin::Form group */}
      <div className='fv-row mb-8'>
        <label className='form-label fs-6 fw-bolder text-gray-900'>Email</label>
        <input
          placeholder='Email'
          {...formik.getFieldProps('email')}
          className={clsx(
            'form-control bg-transparent',
            {'is-invalid': formik.touched.email && formik.errors.email},
            {
              'is-valid': formik.touched.email && !formik.errors.email,
            }
          )}
          type='email'
          name='email'
          autoComplete='off'
          autoFocus
        />
        {formik.touched.email && formik.errors.email && (
          <div className='invalid-feedback'>
            <span role='alert'>{formik.errors.email}</span>
          </div>
        )}
      </div>
      {/* end::Form group */}

      {/* begin::Form group */}
      <div className='fv-row mb-3'>
        <label className='form-label fw-bolder text-gray-900 fs-6 mb-0'>Password</label>
        <div className='position-relative'>
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete='off'
            {...formik.getFieldProps('password')}
            className={clsx(
              'form-control bg-transparent',
              {
                'is-invalid': formik.touched.password && formik.errors.password,
              },
              {
                'is-valid': formik.touched.password && !formik.errors.password,
              }
            )}
          />
          {formik.touched.password && formik.errors.password && (
            <div className='invalid-feedback'>
              <span role='alert'>{formik.errors.password}</span>
            </div>
          )}

          <span
            className={clsx(
              'position-absolute end-0 top-50 translate-middle-y',
              formik.touched.password && formik.errors.password ? 'me-12' : 'me-5'
            )}
          >
            <OverlayTrigger
              placement='top'
              overlay={
                <Tooltip id='tooltip-show-hide-password'>
                  {showPassword ? 'Hide' : 'Show'} Password
                </Tooltip>
              }
            >
              <i
                className={clsx('cursor-pointer fa', {
                  'fa-eye': !showPassword,
                  'fa-eye-slash': showPassword,
                })}
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={3}
                aria-hidden='true'
                aria-label='Show password'
                role='button'
              />
            </OverlayTrigger>
          </span>
        </div>
      </div>
      {/* end::Form group */}

      {/* begin::Wrapper */}
      <div className='d-flex flex-stack flex-wrap gap-3 fs-base fw-semibold mb-8'>
        <div />

        {/* begin::Link */}
        <Link to='/auth/forgot-password' className='link-primary'>
          Forgot Password ?
        </Link>
        {/* end::Link */}
      </div>
      {/* end::Wrapper */}

      {/* begin::Action */}
      <div className='d-grid mb-10'>
        <button
          type='submit'
          id='kt_sign_in_submit'
          className='btn btn-primary'
          disabled={formik.isSubmitting || !formik.isValid}
        >
          {!loading && <span className='indicator-label'>Sign In</span>}
          {loading && (
            <span className='indicator-progress' style={{display: 'block'}}>
              Please wait...
              <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
            </span>
          )}
        </button>
      </div>

      {generalSettings.admission_form_permission === 1 && (
        <>
          <div className='separator separator-content my-14'>
            <span className='w-125px text-gray-500 fw-semibold fs-7'>Or Apply For</span>
          </div>

          <div className='d-grid'>
            <a
              id='kt_admission_form_redirect'
              href={`https://${getTenantCustomDomain()}/admission/login`}
              target='BLANK'
              className='btn btn-outline btn-outline-dashed btn-outline-danger btn-active-light-danger pulse pulse-danger w-100'
            >
              {!loading && <span className='indicator-label'>Admission</span>}
              {loading && (
                <span className='indicator-progress' style={{display: 'block'}}>
                  Please wait...
                  <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                </span>
              )}
            </a>
          </div>
        </>
      )}
      {/* end::Action */}
    </form>
  )
}
