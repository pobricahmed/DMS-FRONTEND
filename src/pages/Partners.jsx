import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import Select from 'react-select';

function Partners() {
    const [partners, setPartners] = useState([]);
    const [showModal, setShowModal] = useState(false);  
    const [editModal, setEditModal] = useState({ show: false, partner: null });
    const [deleteModal, setDeleteModal] = useState({ show: false, partner: null });
    const [form, setForm] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        country: '',
        city: '',
        zipCode: '',
        address: '',
        web: '',
        idNumber: '',
        taxNumber: ''
    });
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        country: '',
        city: '',
        zipCode: '',
        address: '',
        web: '',
        idNumber: '',
        taxNumber: ''
    });

    const token = localStorage.getItem('token');
    const company = JSON.parse(localStorage.getItem('selectedCompany'));

    useEffect(() => {
        fetchPartners();
    }, [currentPage, pageSize, filters]);

    const authObj = {
        headers: {
            Authorization: `Bearer ${token}`
        },
    };

    const fetchPartners = async () => {
        setLoading(true);
        try {
            let queryString = '';
            const activeFilters = Object.entries(filters)
                .filter(([_, value]) => value.trim() !== '')
                .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
            
            if (activeFilters.length > 0) {
                queryString = `?${activeFilters.join('&')}`;
            }

            const res = await axios.get(
                `http://localhost:5000/api/v1/partners/get-partners-paginated/${currentPage}/${pageSize}/${company.companyId}${queryString}`, 
                authObj
            );
            setPartners(res.data.partners);
            setTotalPages(res.data.total_pages);
        } catch (error) {
            console.error('Error fetching partners', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja partnera.');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters({
            name: '',
            email: '',
            phoneNumber: '',
            country: '',
            city: '',
            zipCode: '',
            address: '',
            web: '',
            idNumber: '',
            taxNumber: ''
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCountryChange = (selectedOption) => {
        setForm(prev => ({
            ...prev,
            country: selectedOption ? selectedOption.name : ''
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`http://localhost:5000/api/v1/partners`, form, authObj);
            await fetchPartners();
            setShowModal(false);
            resetForm();
            toast.success(response.data.message || 'Partner uspješno dodana.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja partnera.');
            console.error('Error creating partner', error);
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.put(`http://localhost:5000/api/v1/partners`, form, authObj);
            await fetchPartners();
            setEditModal({ show: false, partner: null });
            resetForm();
            toast.success(response.data.message || 'Partner je uspješno ažuriran.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja partnera.');
            console.error('Error updating partner', error);
        }
    };

    const handleDelete = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/v1/partners/${deleteModal.partner.partnerId}`, authObj);
            await fetchPartners();
            setDeleteModal({ show: false, partner: null });
            toast.success(response.data.message || 'Partner je uspješno obrisan.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja partnera.');
            console.error('Error deleting partner', error);
        }
    };

    const resetForm = () => {
        setForm({
            name: '',
            email: '',
            phoneNumber: '',
            country: '',
            city: '',
            zipCode: '',
            address: '',
            web: '',
            idNumber: '',
            taxNumber: ''
        });
    };

    const openEditModal = (partner) => {
        setForm(partner);
        setEditModal({ show: true, partner });
    };

    const countries = [
        {"code": "AF", "name": "Avganistan"},
        {"code": "AL", "name": "Albanija"},
        {"code": "DZ", "name": "Alžir"},
        {"code": "AD", "name": "Andora"},
        {"code": "AO", "name": "Angola"},
        {"code": "AG", "name": "Antigva i Barbuda"},
        {"code": "AR", "name": "Argentina"},
        {"code": "AM", "name": "Armenija"},
        {"code": "AU", "name": "Australija"},
        {"code": "AT", "name": "Austrija"},
        {"code": "AZ", "name": "Azerbejdžan"},
        {"code": "BS", "name": "Bahami"},
        {"code": "BH", "name": "Bahrein"},
        {"code": "BD", "name": "Bangladeš"},
        {"code": "BB", "name": "Barbados"},
        {"code": "BY", "name": "Bjelorusija"},
        {"code": "BE", "name": "Belgija"},
        {"code": "BZ", "name": "Beliz"},
        {"code": "BJ", "name": "Benin"},
        {"code": "BT", "name": "Butan"},
        {"code": "BO", "name": "Bolivija"},
        {"code": "BA", "name": "Bosna i Hercegovina"},
        {"code": "BW", "name": "Bocvana"},
        {"code": "BR", "name": "Brazil"},
        {"code": "BN", "name": "Brunej"},
        {"code": "BG", "name": "Bugarska"},
        {"code": "BF", "name": "Burkina Faso"},
        {"code": "BI", "name": "Burundi"},
        {"code": "KH", "name": "Kambodža"},
        {"code": "CM", "name": "Kamerun"},
        {"code": "CA", "name": "Kanada"},
        {"code": "CV", "name": "Zelenortska Ostrva"},
        {"code": "CF", "name": "Centralnoafrička Republika"},
        {"code": "TD", "name": "Čad"},
        {"code": "CL", "name": "Čile"},
        {"code": "CN", "name": "Kina"},
        {"code": "CO", "name": "Kolumbija"},
        {"code": "KM", "name": "Komori"},
        {"code": "CG", "name": "Kongo"},
        {"code": "CD", "name": "Demokratska Republika Kongo"},
        {"code": "CR", "name": "Kostarika"},
        {"code": "HR", "name": "Hrvatska"},
        {"code": "CU", "name": "Kuba"},
        {"code": "CY", "name": "Kipar"},
        {"code": "CZ", "name": "Češka"},
        {"code": "DK", "name": "Danska"},
        {"code": "DJ", "name": "Džibuti"},
        {"code": "DM", "name": "Dominika"},
        {"code": "DO", "name": "Dominikanska Republika"},
        {"code": "EC", "name": "Ekvador"},
        {"code": "EG", "name": "Egipat"},
        {"code": "SV", "name": "Salvador"},
        {"code": "GQ", "name": "Ekvatorijalna Gvineja"},
        {"code": "ER", "name": "Eritreja"},
        {"code": "EE", "name": "Estonija"},
        {"code": "ET", "name": "Etiopija"},
        {"code": "FJ", "name": "Fidži"},
        {"code": "FI", "name": "Finska"},
        {"code": "FR", "name": "Francuska"},
        {"code": "GA", "name": "Gabon"},
        {"code": "GM", "name": "Gambija"},
        {"code": "GE", "name": "Gruzija"},
        {"code": "DE", "name": "Njemačka"},
        {"code": "GH", "name": "Gana"},
        {"code": "GR", "name": "Grčka"},
        {"code": "GD", "name": "Grenada"},
        {"code": "GT", "name": "Gvatemala"},
        {"code": "GN", "name": "Gvineja"},
        {"code": "GW", "name": "Gvineja-Bisau"},
        {"code": "GY", "name": "Gvajana"},
        {"code": "HT", "name": "Haiti"},
        {"code": "HN", "name": "Honduras"},
        {"code": "HU", "name": "Mađarska"},
        {"code": "IS", "name": "Island"},
        {"code": "IN", "name": "Indija"},
        {"code": "ID", "name": "Indonezija"},
        {"code": "IR", "name": "Iran"},
        {"code": "IQ", "name": "Irak"},
        {"code": "IE", "name": "Irska"},
        {"code": "IL", "name": "Izrael"},
        {"code": "IT", "name": "Italija"},
        {"code": "CI", "name": "Obala Slonovače"},
        {"code": "JM", "name": "Jamajka"},
        {"code": "JP", "name": "Japan"},
        {"code": "JO", "name": "Jordan"},
        {"code": "KZ", "name": "Kazahstan"},
        {"code": "KE", "name": "Kenija"},
        {"code": "KI", "name": "Kiribati"},
        {"code": "KP", "name": "Sjeverna Koreja"},
        {"code": "KR", "name": "Južna Koreja"},
        {"code": "KW", "name": "Kuvajt"},
        {"code": "KG", "name": "Kirgistan"},
        {"code": "LA", "name": "Laos"},
        {"code": "LV", "name": "Latvija"},
        {"code": "LB", "name": "Liban"},
        {"code": "LS", "name": "Lesoto"},
        {"code": "LR", "name": "Liberija"},
        {"code": "LY", "name": "Libija"},
        {"code": "LI", "name": "Lihtenštajn"},
        {"code": "LT", "name": "Litvanija"},
        {"code": "LU", "name": "Luksemburg"},
        {"code": "MG", "name": "Madagaskar"},
        {"code": "MW", "name": "Malavi"},
        {"code": "MY", "name": "Malezija"},
        {"code": "MV", "name": "Maldivi"},
        {"code": "ML", "name": "Mali"},
        {"code": "MT", "name": "Malta"},
        {"code": "MH", "name": "Maršalska Ostrva"},
        {"code": "MR", "name": "Mauritanija"},
        {"code": "MU", "name": "Mauricijus"},
        {"code": "MX", "name": "Meksiko"},
        {"code": "FM", "name": "Mikronezija"},
        {"code": "MD", "name": "Moldavija"},
        {"code": "MC", "name": "Monako"},
        {"code": "MN", "name": "Mongolija"},
        {"code": "ME", "name": "Crna Gora"},
        {"code": "MA", "name": "Maroko"},
        {"code": "MZ", "name": "Mozambik"},
        {"code": "MM", "name": "Mjanmar"},
        {"code": "NA", "name": "Namibija"},
        {"code": "NR", "name": "Nauru"},
        {"code": "NP", "name": "Nepal"},
        {"code": "NL", "name": "Nizozemska"},
        {"code": "NZ", "name": "Novi Zeland"},
        {"code": "NI", "name": "Nikaragva"},
        {"code": "NE", "name": "Niger"},
        {"code": "NG", "name": "Nigerija"},
        {"code": "MK", "name": "Sjeverna Makedonija"},
        {"code": "NO", "name": "Norveška"},
        {"code": "OM", "name": "Oman"},
        {"code": "PK", "name": "Pakistan"},
        {"code": "PW", "name": "Palau"},
        {"code": "PA", "name": "Panama"},
        {"code": "PG", "name": "Papua Nova Gvineja"},
        {"code": "PY", "name": "Paragvaj"},
        {"code": "PE", "name": "Peru"},
        {"code": "PH", "name": "Filipini"},
        {"code": "PL", "name": "Poljska"},
        {"code": "PT", "name": "Portugal"},
        {"code": "QA", "name": "Katar"},
        {"code": "RO", "name": "Rumunija"},
        {"code": "RU", "name": "Rusija"},
        {"code": "RW", "name": "Ruanda"},
        {"code": "KN", "name": "Sent Kits i Nevis"},
        {"code": "LC", "name": "Sveta Lucija"},
        {"code": "VC", "name": "Sveti Vincent i Grenadini"},
        {"code": "WS", "name": "Samoa"},
        {"code": "SM", "name": "San Marino"},
        {"code": "ST", "name": "Sao Tome i Principe"},
        {"code": "SA", "name": "Saudijska Arabija"},
        {"code": "SN", "name": "Senegal"},
        {"code": "RS", "name": "Srbija"},
        {"code": "SC", "name": "Sejšeli"},
        {"code": "SL", "name": "Sijera Leone"},
        {"code": "SG", "name": "Singapur"},
        {"code": "SK", "name": "Slovačka"},
        {"code": "SI", "name": "Slovenija"},
        {"code": "SB", "name": "Solomonska Ostrva"},
        {"code": "SO", "name": "Somalija"},
        {"code": "ZA", "name": "Južnoafrička Republika"},
        {"code": "SS", "name": "Južni Sudan"},
        {"code": "ES", "name": "Španija"},
        {"code": "LK", "name": "Šri Lanka"},
        {"code": "SD", "name": "Sudan"},
        {"code": "SR", "name": "Surinam"},
        {"code": "SE", "name": "Švedska"},
        {"code": "CH", "name": "Švicarska"},
        {"code": "SY", "name": "Sirija"},
        {"code": "TW", "name": "Tajvan"},
        {"code": "TJ", "name": "Tadžikistan"},
        {"code": "TZ", "name": "Tanzanija"},
        {"code": "TH", "name": "Tajland"},
        {"code": "TL", "name": "Istočni Timor"},
        {"code": "TG", "name": "Togo"},
        {"code": "TO", "name": "Tonga"},
        {"code": "TT", "name": "Trinidad i Tobago"},
        {"code": "TN", "name": "Tunis"},
        {"code": "TR", "name": "Turska"},
        {"code": "TM", "name": "Turkmenistan"},
        {"code": "TV", "name": "Tuvalu"},
        {"code": "UG", "name": "Uganda"},
        {"code": "UA", "name": "Ukrajina"},
        {"code": "AE", "name": "Ujedinjeni Arapski Emirati"},
        {"code": "GB", "name": "Ujedinjeno Kraljevstvo"},
        {"code": "US", "name": "Sjedinjene Američke Države"},
        {"code": "UY", "name": "Urugvaj"},
        {"code": "UZ", "name": "Uzbekistan"},
        {"code": "VU", "name": "Vanuatu"},
        {"code": "VA", "name": "Vatikan"},
        {"code": "VE", "name": "Venecuela"},
        {"code": "VN", "name": "Vijetnam"},
        {"code": "YE", "name": "Jemen"},
        {"code": "ZM", "name": "Zambija"},
        {"code": "ZW", "name": "Zimbabve"}
    ];

    const countryOptions = countries.map(country => ({
        value: country.code,
        label: country.name,
        name: country.name
    }));

    const selectedCountry = form.country ? countryOptions.find(option => option.name === form.country) : null;

    return (
        <>
            <Navbar />
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h2 className="mb-2 mb-md-0">Partneri</h2>
                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-outline-secondary" 
                            onClick={resetFilters}
                            title="Resetuj filtere"
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            <span className="d-none d-md-inline ms-1">Resetuj filtere</span>
                        </button>
                        <button className="btn btn-primary" onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}>
                            <i className="bi bi-plus-lg d-md-none"></i>
                            <span className="d-none d-md-inline">Dodaj novog partnera</span>
                        </button>
                    </div>
                </div>

                <div className="table-responsive" style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="table table-striped" style={{ minWidth: '100%' }}>
                        <thead>
                            <tr>
                                <th style={{ width: '40px' }}>#</th>
                                <th style={{ minWidth: '150px' }}>
                                    Naziv
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.name}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '150px' }}>
                                    Email
                                    <input
                                        type="text"
                                        name="email"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.email}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    Telefon
                                    <input
                                        type="text"
                                        name="phoneNumber"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.phoneNumber}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    Država
                                    <input
                                        type="text"
                                        name="country"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.country}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    Grad
                                    <input
                                        type="text"
                                        name="city"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.city}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '100px' }}>
                                    Poštanski broj
                                    <input
                                        type="text"
                                        name="zipCode"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.zipCode}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '150px' }}>
                                    Adresa
                                    <input
                                        type="text"
                                        name="address"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.address}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    Web
                                    <input
                                        type="text"
                                        name="web"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.web}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    ID broj
                                    <input
                                        type="text"
                                        name="idNumber"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.idNumber}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>
                                    PIB
                                    <input
                                        type="text"
                                        name="taxNumber"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.taxNumber}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th style={{ minWidth: '120px' }}>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="12" className="text-center">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : partners?.length === 0 ? (
                                <tr>
                                    <td colSpan="12" className="text-center">Nema partnera</td>
                                </tr>
                            ) : (
                                partners?.map((partner, index) => (
                                    <tr key={partner.partnerId}>
                                        <td>{index + 1}</td>
                                        <td>{partner.name}</td>
                                        <td>{partner.email}</td>
                                        <td>{partner.phoneNumber}</td>
                                        <td>{partner.country}</td>
                                        <td>{partner.city}</td>
                                        <td>{partner.zipCode}</td>
                                        <td>{partner.address}</td>
                                        <td>{partner.web}</td>
                                        <td>{partner.idNumber}</td>
                                        <td>{partner.taxNumber}</td>
                                        <td>
                                            <div className="d-flex gap-1">
                                                <button 
                                                    className="btn btn-outline-warning btn-sm" 
                                                    onClick={() => openEditModal(partner)}
                                                    title="Uredi"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button 
                                                    className="btn btn-outline-danger btn-sm" 
                                                    onClick={() => setDeleteModal({ show: true, partner })}
                                                    title="Obriši"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <nav>
                    <ul className="pagination justify-content-center flex-wrap">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(1)}>Prva</button>
                        </li>
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>Prethodna</button>
                        </li>
                        <li className="page-item active">
                            <span className="page-link">{currentPage} / {totalPages}</span>
                        </li>
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>Sljedeća</button>
                        </li>
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(totalPages)}>Posljednja</button>
                        </li>
                        <li className="page-item">
                            <select 
                                className="form-select ms-2" 
                                value={pageSize} 
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                style={{ width: 'auto' }}
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </li>
                    </ul>
                </nav>
            </div>

            {showModal && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => {
                            setShowModal(false);
                            resetForm();
                        }}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Dodaj novog partnera</h5>
                                        <button type="button" className="btn-close" onClick={() => {
                                            setShowModal(false);
                                            resetForm();
                                        }}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv</label>
                                            <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Email</label>
                                                <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Telefon</label>
                                                <input type="text" name="phoneNumber" className="form-control" value={form.phoneNumber} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Država</label>
                                            <Select
                                                options={countryOptions}
                                                value={selectedCountry}
                                                onChange={handleCountryChange}
                                                placeholder="Odaberite državu..."
                                                isSearchable
                                                noOptionsMessage={() => "Nema rezultata"}
                                            />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Grad</label>
                                                <input type="text" name="city" className="form-control" value={form.city} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Poštanski broj</label>
                                                <input type="text" name="zipCode" className="form-control" value={form.zipCode} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Adresa</label>
                                            <input type="text" name="address" className="form-control" value={form.address} onChange={handleChange} />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Web stranica</label>
                                                <input type="text" name="web" className="form-control" value={form.web} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">ID broj</label>
                                                <input type="text" name="idNumber" className="form-control" value={form.idNumber} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">PIB</label>
                                            <input type="text" name="taxNumber" className="form-control" value={form.taxNumber} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={() => {
                                            setShowModal(false);
                                            resetForm();
                                        }}>Otkaži</button>
                                        <button type="submit" className="btn btn-primary">Spasi</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {editModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => {
                            setEditModal({ show: false, partner: null });
                            resetForm();
                        }}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <form onSubmit={handleEditSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Uredi partnera</h5>
                                        <button type="button" className="btn-close" onClick={() => {
                                            setEditModal({ show: false, partner: null });
                                            resetForm();
                                        }}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv</label>
                                            <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Email</label>
                                                <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Telefon</label>
                                                <input type="text" name="phoneNumber" className="form-control" value={form.phoneNumber} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Država</label>
                                            <Select
                                                options={countryOptions}
                                                value={selectedCountry}
                                                onChange={handleCountryChange}
                                                placeholder="Odaberite državu..."
                                                isSearchable
                                                noOptionsMessage={() => "Nema rezultata"}
                                            />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Grad</label>
                                                <input type="text" name="city" className="form-control" value={form.city} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Poštanski broj</label>
                                                <input type="text" name="zipCode" className="form-control" value={form.zipCode} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Adresa</label>
                                            <input type="text" name="address" className="form-control" value={form.address} onChange={handleChange} />
                                        </div>
                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Web stranica</label>
                                                <input type="text" name="web" className="form-control" value={form.web} onChange={handleChange} />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">ID broj</label>
                                                <input type="text" name="idNumber" className="form-control" value={form.idNumber} onChange={handleChange} />
                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">PIB</label>
                                            <input type="text" name="taxNumber" className="form-control" value={form.taxNumber} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={() => {
                                            setEditModal({ show: false, partner: null });
                                            resetForm();
                                        }}>Otkaži</button>
                                        <button type="submit" className="btn btn-primary">Spasi izmjene</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {deleteModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setDeleteModal({ show: false, partner: null })}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Potvrda brisanja</h5>
                                    <button type="button" className="btn-close" onClick={() => setDeleteModal({ show: false, partner: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati partnera <strong>{deleteModal.partner.name}</strong>?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ show: false, partner: null })}>Otkaži</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDelete}>Obriši</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

export default Partners;