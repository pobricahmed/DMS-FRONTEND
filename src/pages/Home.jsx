import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Select from 'react-select';

function Home() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token');

  const authObj = {
    headers: {
      Authorization: `Bearer ${token}`
    },
  };

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get('http://localhost:5000/api/v1/companies/get-companies', authObj);
        
        const formattedCompanies = response.data.map(company => ({
          value: company.companyId,
          label: company.name,
          ...company
        }));
        
        setCompanies(formattedCompanies);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch companies');
        console.error('Error fetching companies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleCompanyChange = (selectedOption) => {
    localStorage.setItem("selectedCompany", JSON.stringify(selectedOption));
    setSelectedCompany(selectedOption);
  };

  return (
    <>
      <Navbar company={selectedCompany} />
      <div className="home-container">
        <div className="welcome-content">
          <h2>Dobrodošli u Document Management System</h2>
          <p>Molimo Vas odaberite kompaniju sa kojom želite raditi</p>
          
          {loading ? (
            <p className="loading-message">Učitavanje kompanija...</p>
          ) : error ? (
            <p className="error-message">Greška: {error}</p>
          ) : (
            <div className="select-container">
              <Select
                value={selectedCompany ? selectedCompany : JSON.parse(localStorage.getItem("selectedCompany"))}
                onChange={handleCompanyChange}
                options={companies}
                placeholder="Odaberite kompaniju"
                isSearchable
                noOptionsMessage={() => "Nema dostupnih kompanija"}
                className="company-select"
                classNamePrefix="select"
              />
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .home-container {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-height: calc(100vh - 80px); /* Adjust based on your navbar height */
          padding: 20px;
          color: #212529;
          text-align: center;
        }
        
        .welcome-content {
          max-width: 800px;
          width: 100%;
          padding: 20px;
        }
        
        h2 {
          font-size: 2rem;
          margin-bottom: 1rem;
        }
        
        p {
          font-size: 1.1rem;
          margin-bottom: 2rem;
        }
        
        .loading-message {
          font-size: 1rem;
          color: #6c757d;
        }
        
        .error-message {
          color: #dc3545;
          font-size: 1rem;
        }
        
        .select-container {
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          h2 {
            font-size: 1.5rem;
          }
          
          p {
            font-size: 1rem;
          }
          
          .select-container {
            max-width: 300px;
          }
        }
        
        @media (max-width: 480px) {
          h2 {
            font-size: 1.3rem;
          }
          
          p {
            font-size: 0.9rem;
          }
          
          .select-container {
            max-width: 250px;
          }
        }
      `}</style>
    </>
  );
}

export default Home;