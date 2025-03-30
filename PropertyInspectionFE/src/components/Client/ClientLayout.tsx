import { Outlet } from 'react-router'
import ClientNav from './ClientNav'

const ClientLayout = () => {
  return (
    <div>
        <ClientNav/>
        <Outlet/>
      
    </div>
  )
}

export default ClientLayout
