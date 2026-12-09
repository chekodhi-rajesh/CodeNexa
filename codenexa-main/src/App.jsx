import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Stub from './pages/Stub.jsx'
import LessonPage from './pages/LessonPage.jsx'
import FunctionLibrary from './pages/FunctionLibrary.jsx'
import Roadmap from './pages/Roadmap.jsx'
import DayPage from './pages/DayPage.jsx'
import Challenge from './pages/Challenge.jsx'
import Result from './pages/Result.jsx'
import Achievements from './pages/Achievements.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import InterviewBank from './pages/InterviewBank.jsx'
import MockInterview from './pages/MockInterview.jsx'
import CodingRound from './pages/CodingRound.jsx'
import CodingProblem from './pages/CodingProblem.jsx'
import PythonCompiler from './pages/PythonCompiler.jsx'

// Later phases replace each Stub with a real page. Add routes here.
export default function App() {
  return (<Routes><Route element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="roadmap" element={<Roadmap />} />
    <Route path="login" element={<Login />} /><Route path="register" element={<Register />} />
    <Route path="forgot-password" element={<ForgotPassword />} /><Route path="reset-password" element={<ResetPassword />} />
    <Route path="library" element={<FunctionLibrary />} />
    <Route path="compiler" element={<PythonCompiler />} />
    <Route element={<ProtectedRoute />}>
      <Route path="lesson/:day" element={<LessonPage />} />
      <Route path="day/:day" element={<DayPage />} />
      <Route path="challenge/:day/:level" element={<Challenge />} />
      <Route path="result/:day/:level" element={<Result />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="interview" element={<InterviewBank />} /><Route path="interview/mock" element={<MockInterview />} />
      <Route path="interview/coding" element={<CodingRound />} /><Route path="interview/coding/:id" element={<CodingProblem />} />
      <Route path="achievements" element={<Achievements />} /><Route path="profile" element={<Profile />} /><Route path="settings" element={<Settings />} />
    </Route>
    <Route path="*" element={<Stub title="Page not found" />} />
  </Route></Routes>)
}
