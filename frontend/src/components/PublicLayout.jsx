import React from 'react'
import Header from './Header'
import { Outlet } from 'react-router-dom'
import Footer from '../components/Footer'
import WhatsAppFloating from './Shared/WhatsAppFloating'


const PublicLayout = () => {
    return (
        <div>
            <Header />
            <main className="min-h-screen mt-20">
                <Outlet />
            </main>
            <Footer />

            <WhatsAppFloating />

        </div>
    )
}

export default PublicLayout