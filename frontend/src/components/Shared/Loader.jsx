import { Loader2 } from 'lucide-react'
import React from 'react'

const Loader = () => {
    return (
        <div className="flex justify-center items-center min-h-screen">
            <Loader2 className="animate-spin text-indigo-600" size={48} />
        </div>
    )
}

export default Loader