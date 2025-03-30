import InspectorNav from './InspectorNav'
import { Outlet } from 'react-router'

const InspectorLayout = () => {
  return (
    <div>
      <InspectorNav/>
      <Outlet/>
    </div>
  )
}

export default InspectorLayout
