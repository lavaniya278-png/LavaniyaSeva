const Error = ({message ="something is wrong"}) => {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-red-50">
        <h1 className="text-3xl font-bold text-red-600 text-center mt-20">
            {message} 
        </h1>

    </div>
  )
}

export default Error