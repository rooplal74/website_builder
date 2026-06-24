import { useNavigate, useParams } from "react-router-dom"
import { AuthView } from "@daveyplate/better-auth-ui"

export default function AuthPage() {
  const { mode } = useParams()
  const navigate = useNavigate()

  return (
    <main className="p-6 flex flex-col justify-center items-center h-[80vh]">
      <AuthView
      key={mode}
      pathname={mode || "login"} 
      basePath="/auth" 
      navigate={(path) => {
        navigate(path)
      }} 
      classNames={{base: 'bg-black/10 ring ring-indigo-900'}}
      />
    </main>
  )
}