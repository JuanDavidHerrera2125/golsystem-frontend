import React from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import MainContent from './MainContent'

const AppLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-dark-bg overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <MainContent>
          {children}
        </MainContent>
      </div>
    </div>
  )
}

export default AppLayout
