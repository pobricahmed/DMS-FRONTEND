import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import Users from './pages/Users';
import Companies from './pages/Companies';
import PageNotFound from './pages/PageNotFound.jsx'
import FileCategories from './pages/FileCategories.jsx';
import Files from './pages/Files.jsx';
import FileTypes from './pages/FileTypes.jsx';
import Partners from './pages/Partners.jsx';
import { ToastContainer } from 'react-toastify';

function App() {
  const token = localStorage.getItem('token') || null;
  const userString = localStorage.getItem('user') || null;
  const user = userString ? JSON.parse(userString) : null;
  const isAdmin = user?.role?.roleName === 'ADMIN';

  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={token && user ? <Home /> : <Login />} />
          <Route path="*" element={<PageNotFound />} />

          {/* Admin-only routes */}
          <Route 
            path="/users" 
            element={
              token && user ? (
                isAdmin ? <Users /> : <Navigate to="/" />
              ) : (
                <Navigate to="/" />
              )
            } 
          />
          <Route 
            path="/companies" 
            element={
              token && user ? (
                isAdmin ? <Companies /> : <Navigate to="/" />
              ) : (
                <Navigate to="/" />
              )
            } 
          />

          {/* Regular protected routes */}
          <Route path="/fileCategories" element={token && user ? <FileCategories /> : <Navigate to="/" />} />
          <Route path="/fileTypes" element={token && user ? <FileTypes /> : <Navigate to="/" />} />
          <Route path="/files" element={token && user ? <Files /> : <Navigate to="/" />} />
          <Route path="/partners" element={token && user ? <Partners /> : <Navigate to="/" />} />

        </Routes>
      </Router>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;