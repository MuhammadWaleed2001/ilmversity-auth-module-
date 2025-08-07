import {getTenantCustomImage, getTenantName} from 'common/HelperFunctions'
import Logo from 'common/components/Logo'
import {BUILD_VERSION} from 'common/constants'
import {useEffect, useState} from 'react'
import {useDispatch, useSelector} from 'react-redux'
import {Link, Outlet} from 'react-router'
import {getGeneralSettings} from 'setup/redux/Actions/General/settings'

import {toAbsoluteUrl} from '_metronic/helpers'

const AuthLayout = () => {
  const dispatch = useDispatch()

  const generalSettings = useSelector<any>(({mainReducer}) => mainReducer.generalSettings) as any

  const [backgroundUrl, setBackgroundUrl] = useState(toAbsoluteUrl('/media/background/6.png'))

  const initBackgroundImage = () => {
    const customBackgroundImage = getTenantCustomImage('background_image')
    if (customBackgroundImage) setBackgroundUrl(customBackgroundImage)
    else if (generalSettings.background_image) setBackgroundUrl(generalSettings.background_image)
  }

  useEffect(() => {
    dispatch(getGeneralSettings())
    initBackgroundImage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    initBackgroundImage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generalSettings])

  return (
    <div
      className='d-flex flex-column flex-column-fluid bgi-position-y-bottom position-x-center bgi-no-repeat bgi-size-contain bgi-attachment-fixed'
      style={{
        backgroundImage: `url(${backgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPositionX: 'center',
        backgroundPositionY: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* begin::Content */}
      <div className='d-flex flex-center flex-column flex-column-fluid p-10 pb-lg-20'>
        {/* begin::Logo */}
        <Link to='/auth/login' className='mb-12'>
          <Logo
            showBranchLogo={false}
            style={{
              maxHeight: '200px',
            }}
          />
        </Link>
        {/* end::Logo */}
        {/* begin::Wrapper */}
        <div className='w-100 mw-550px w-lg-50 bg-body rounded shadow-sm p-10 p-lg-15 mx-auto'>
          <Outlet />
        </div>
        {/* end::Wrapper */}
      </div>
      {/* end::Content */}
      {/* begin::Footer */}
      <div className='d-flex flex-center flex-column-auto p-10'>
        <div className='d-flex gap-5 align-items-center fw-bold fs-6'>
          {/* {!generalSettings?.powered_by_text && (
            <span>
              Powered by
              <a
                href='https://ilmversity.com'
                target='_blank'
                className='text-dark text-hover-primary px-2'
                rel='noreferrer'
              >
                Ilmversity
              </a>
            </span>
          )} */}
          {getTenantName() !== 'lgs' && !!generalSettings?.powered_by_text && (
            <div dangerouslySetInnerHTML={{__html: generalSettings?.powered_by_text}} />
          )}
          <div>Build: {BUILD_VERSION}</div>
        </div>
      </div>
      {/* end::Footer */}
    </div>
  )
}

export {AuthLayout}
