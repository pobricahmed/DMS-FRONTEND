import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import {toast} from 'react-toastify';

function FileTypes() {
    const [types, setTypes] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editModal, setEditModal] = useState({ show: false, type: null });
    const [deleteModal, setDeleteModal] = useState({ show: false, type: null });
    const [form, setForm] = useState({
        fileTypeName: ''
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        fileTypeName: ''
    });

    const token = localStorage.getItem('token');
    const company = JSON.parse(localStorage.getItem('selectedCompany'));
    const companyId = company?.companyId;

    useEffect(() => {
        fetchTypes();
    }, [currentPage, pageSize, filters]);

    const authObj = {
        headers: {
            Authorization: `Bearer ${token}`
        },
    };

    const fetchTypes = async () => {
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
                `http://localhost:5000/api/v1/fileTypes/get-file-types-paginated/${currentPage}/${pageSize}/${companyId}${queryString}`, 
                authObj
            );
            setTypes(res.data.fileTypes);
            setTotalPages(res.data.total_pages);
        } catch (error) {
            console.error('Error fetching types', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja tipova fajlova.');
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
            fileTypeName: ''
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...form,
                companyId
            };
            const res = await axios.post('http://localhost:5000/api/v1/fileTypes', payload, authObj);
            await fetchTypes();
            setShowModal(false);
            resetForm();
            toast.success(res.data.message || 'Tip fajla uspješno dodan!');
        } catch (error) {
            console.error('Error creating type', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja tipa fajla!');
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put(`http://localhost:5000/api/v1/fileTypes`, form, authObj);
            await fetchTypes();
            setEditModal({ show: false, type: null });
            resetForm();
            toast.success(res.data.message || 'Tip fajla uspješno ažuriran!');
        } catch (error) {
            console.error('Error updating type', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja tipa fajla!');
        }
    };

    const handleDelete = async () => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/v1/fileTypes/${deleteModal.type.fileTypeId}`, authObj);
            await fetchTypes();
            setDeleteModal({ show: false, type: null });
            toast.success(res.data.message || 'Tip fajla uspješno obrisan!');
        } catch (error) {
            console.error('Error deleting type', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja tipa fajla!');
        }
    };

    const resetForm = () => {
        setForm({
            fileTypeName: ''
        });
    };

    const openEditModal = (type) => {
        setForm(type);
        setEditModal({ show: true, type });
    };

    const handleCloseCreateModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleCloseEditModal = () => {
        setEditModal({ show: false, type: null });
        resetForm();
    };

    return (
        <>
            <Navbar />
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h2 className="mb-2 mb-md-0">Tipovi fajlova</h2>
                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-outline-secondary" 
                            onClick={resetFilters}
                            title="Resetuj filtere"
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            <span className="d-none d-md-inline ms-1">Resetuj filtere</span>
                        </button>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            <i className="bi bi-plus-lg d-md-none"></i>
                            <span className="d-none d-md-inline">Dodaj novi tip</span>
                        </button>
                    </div>
                </div>

                <div className="table-responsive" style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="table table-striped" style={{ minWidth: '100%' }}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>
                                    Naziv tipa fajla
                                    <input
                                        type="text"
                                        name="fileTypeName"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.fileTypeName}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="text-center">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : types?.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center">Nema tipova fajlova</td>
                                </tr>
                            ) : (
                                types?.map((type, index) => (
                                    <tr key={type.fileTypeId}>
                                        <td>{index + 1}</td>
                                        <td>{type.fileTypeName}</td>
                                        <td>
                                            <div className="d-flex gap-1">
                                                <button 
                                                    className="btn btn-outline-warning btn-sm" 
                                                    onClick={() => openEditModal(type)}
                                                    title="Uredi"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button 
                                                    className="btn btn-outline-danger btn-sm" 
                                                    onClick={() => setDeleteModal({ show: true, type })}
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
                        onClick={handleCloseCreateModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Dodaj novi tip fajla</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseCreateModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv tipa fajla</label>
                                            <input 
                                                type="text" 
                                                name="fileTypeName" 
                                                className="form-control" 
                                                value={form.fileTypeName} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseCreateModal}>Otkaži</button>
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
                        onClick={handleCloseEditModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <form onSubmit={handleEditSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Uredi tip fajla</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseEditModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv tipa fajla</label>
                                            <input 
                                                type="text" 
                                                name="fileTypeName" 
                                                className="form-control" 
                                                value={form.fileTypeName} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseEditModal}>Otkaži</button>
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
                        onClick={() => setDeleteModal({ show: false, type: null })}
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
                                    <button type="button" className="btn-close" onClick={() => setDeleteModal({ show: false, type: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati tip fajla <strong>{deleteModal.type?.fileTypeName}</strong>?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ show: false, type: null })}>Otkaži</button>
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

export default FileTypes;