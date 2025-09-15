import { Link, useNavigate } from 'react-router-dom';

function Navbar(props) {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"))

  const handleLogout = () => {
    localStorage.clear()
    window.location.reload();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">
          <span>DMS</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          {/* Left side navigation */}
          {
  (localStorage.getItem("selectedCompany") || props.selectedCompany) ? (
    user.role.roleName === "ADMIN" ? (
      <ul className="navbar-nav me-auto mb-2 mb-lg-0">
        <li className="nav-item">
          <Link className="nav-link" to="/">
            <i className="bi bi-house-door d-lg-none me-2"></i>
            <span className="d-lg-inline">Početna</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/companies">
            <i className="bi bi-building d-lg-none me-2"></i>
            <span className="d-lg-inline">Kompanije</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/users">
            <i className="bi bi-people d-lg-none me-2"></i>
            <span className="d-lg-inline">Korisnici</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/partners">
            <i className="bi bi-people d-lg-none me-2"></i>
            <span className="d-lg-inline">Partneri</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/fileCategories">
            <i className="bi bi-folder d-lg-none me-2"></i>
            <span className="d-lg-inline">Kategorije fajlova</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/fileTypes">
            <i className="bi bi-tag d-lg-none me-2"></i>
            <span className="d-lg-inline">Tipovi fajlova</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/files">
            <i className="bi bi-table d-lg-none me-2"></i>
            <span className="d-lg-inline">Fajlovi</span>
          </Link>
        </li>
      </ul>
    ) : user.role.roleName === "USER" ? (
      <ul className="navbar-nav me-auto mb-2 mb-lg-0">
        <li className="nav-item">
          <Link className="nav-link" to="/">
            <i className="bi bi-house-door d-lg-none me-2"></i>
            <span className="d-lg-inline">Početna</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/partners">
            <i className="bi bi-people d-lg-none me-2"></i>
            <span className="d-lg-inline">Partneri</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/fileCategories">
            <i className="bi bi-folder d-lg-none me-2"></i>
            <span className="d-lg-inline">Kategorije fajlova</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/fileTypes">
            <i className="bi bi-tag d-lg-none me-2"></i>
            <span className="d-lg-inline">Tipovi fajlova</span>
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to="/files">
            <i className="bi bi-table d-lg-none me-2"></i>
            <span className="d-lg-inline">Fajlovi</span>
          </Link>
        </li>
      </ul>
    ) : (
      <ul className="navbar-nav me-auto mb-2 mb-lg-0">
        <li className="nav-item">
          <Link className="nav-link" to="/">
            <i className="bi bi-house-door d-lg-none me-2"></i>
            <span className="d-lg-inline">Početna</span>
          </Link>
        </li>
      </ul>
    )
  ) : (
    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
      <li className="nav-item">
        <Link className="nav-link" to="/">
          <i className="bi bi-house-door d-lg-none me-2"></i>
          <span className="d-lg-inline">Početna</span>
        </Link>
      </li>
    </ul>
  )
}

          {/* Right side profile dropdown */}
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle d-flex align-items-center"
                href="#"
                id="profileDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <i className="bi bi-person-circle me-1"></i>
                <span className="d-none d-sm-inline">
                  {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).username : 'Profil'}
                </span>
              </a>
              <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                <li>
                  <button className="dropdown-item" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>Odjava
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
      <style jsx>{`
        .navbar-brand {
          font-size: 1.1rem;
          white-space: nowrap;
        }
        
        .navbar-nav .nav-link {
          white-space: nowrap;
          padding: 0.5rem 0.75rem;
        }
        
        @media (min-width: 992px) {
          .navbar-nav .nav-link {
            padding: 0.5rem 0.6rem;
            font-size: 0.95rem;
          }
          
          .navbar-brand {
            margin-right: 1.5rem;
          }
        }
        
        @media (max-width: 991px) {
          .navbar-collapse {
            background-color: #343a40;
            padding: 0.5rem 1rem;
            margin-top: 0.5rem;
            border-radius: 0.25rem;
          }
        }
        
        @media (max-width: 700px) {
          .navbar-brand {
            font-size: 1rem;
          }
          .navbar-nav .nav-link {
            font-size: 0.9rem;
          }
          .dropdown-menu {
            min-width: 150px;
          }
        }
        
        @media (max-width: 400px) {
          .navbar-brand {
            font-size: 0.9rem;
          }
          .bi-person-circle {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </nav>
  );
}

export default Navbar;