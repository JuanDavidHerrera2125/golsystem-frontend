import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import MainContent from './MainContent'

const AppLayout = () => {
  return (
    <div className="flex h-screen bg-dark-bg overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <MainContent>
          <Outlet /> {/* React Router inyecta las páginas aquí */}
        </MainContent>
      </div>
    </div>
  )
}

export default AppLayout
