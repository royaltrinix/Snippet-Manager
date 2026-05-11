import { BrowserRouter, Routes, Route } from "react-router-dom"
import Dashboard from "./pages/Dashboard"
import LandingPage from "./pages/LandingPage"
import Login from "./pages/Login"
import SignUp from "./pages/SignUp"
import { AuthContextProvider } from "./context/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute"
import AllSnippets from "./pages/AllSnippets"
import SnippetDetail from "./pages/SnippetDetail"
import Layout from "./components/Layout"
import AiEnhanced from "./pages/AiEnhanced"
import Favourites from "./pages/Favourites"
import Shared from "./pages/Shared"     
import VersionHistory from "./pages/VersionHistory"
import SearchPage from "./pages/Search"

function App() {

  return (
    <AuthContextProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage/>} />
          <Route path = "/signup" element={<SignUp/> }/>
          <Route path = "/login" element={<Login/> }/>
          <Route element={<Layout />}>
            <Route path = "/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute> }/>
            <Route path="/snippets" element={<ProtectedRoute><AllSnippets /></ProtectedRoute>} />
            <Route path="/snippet/:id" element={<ProtectedRoute><SnippetDetail /></ProtectedRoute>} />
            <Route path="/ai-enhanced" element={<ProtectedRoute><AiEnhanced /></ProtectedRoute>} />
            <Route path="/favourites" element={<ProtectedRoute><Favourites /></ProtectedRoute>} />
            <Route path="/shared" element={<ProtectedRoute><Shared /></ProtectedRoute>} />
            <Route path="/versions" element={<ProtectedRoute><VersionHistory /></ProtectedRoute>} />
            <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthContextProvider>
  )
}

export default App
