import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import Select from 'react-select';

function Files() {
    const [files, setFiles] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editModal, setEditModal] = useState({ show: false, file: null });
    const [deleteModal, setDeleteModal] = useState({ show: false, file: null });
    const [notesModal, setNotesModal] = useState({ 
        show: false, 
        file: null, 
        notes: [], 
        currentPage: 1, 
        totalPages: 1,
        filters: {
            value: '',
            users: []
        }
    });
    const [commentsModal, setCommentsModal] = useState({ 
        show: false, 
        file: null, 
        comments: [], 
        currentPage: 1, 
        totalPages: 1,
        filters: {
            value: '',
            users: []
        }
    });
    const [historyModal, setHistoryModal] = useState({ 
        show: false, 
        file: null, 
        history: [], 
        currentPage: 1, 
        totalPages: 1,
        filters: {
            fieldName: '',
            oldFieldValue: '',
            newFieldValue: '',
            users: []
        }
    });
    const [deleteNoteModal, setDeleteNoteModal] = useState({ show: false, noteId: null });
    const [deleteCommentModal, setDeleteCommentModal] = useState({ show: false, commentId: null });
    const [fileCategories, setFileCategories] = useState([]);
    const [fileTypes, setFileTypes] = useState([]);
    const [users, setUsers] = useState([]);
    const [partners, setPartners] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedEditFile, setSelectedEditFile] = useState(null);
    const [newNote, setNewNote] = useState('');
    const [newComment, setNewComment] = useState('');
    const [editingNote, setEditingNote] = useState({ id: null, value: '' });
    const [editingComment, setEditingComment] = useState({ id: null, value: '' });
    const [form, setForm] = useState({
        subject: '',
        description: '',
        fileCategoryId: null,
        fileTypeId: null,
        partners: []
    });
    const [pdfModal, setPdfModal] = useState({ show: false, url: '', fileName: '' });
    const [dateFilterModal, setDateFilterModal] = useState({ show: false, createdAtFrom: '', createdAtTo: '' });
    const [actionsModal, setActionsModal] = useState({ show: false, file: null });
    const [isUploading, setIsUploading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        fileName: '',
        subject: '',
        description: '',
        fileCategories: [],
        fileTypes: [],
        users: [],
        partners: [],
        createdAtFrom: '',
        createdAtTo: ''
    });

    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    const company = JSON.parse(localStorage.getItem('selectedCompany'));

    useEffect(() => {
        fetchFiles();
        fetchFileCategories();
        fetchFileTypes();
        fetchUsers();
        fetchPartners();
    }, [currentPage, pageSize, filters]);

    const authObj = {
        headers: {
            Authorization: `Bearer ${token}`
        },
    };

    const fetchPartners = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/v1/partners/get-partners/${company.companyId}`, authObj);
            setPartners(res.data.map(partner => ({
                value: partner.partnerId,
                label: partner.name
            })));
        } catch (error) {
            console.error('Error fetching partners', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja partnera.');
        }
    };

    const fetchFiles = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            
            if (filters.fileName.trim() !== '') {
                params.append('fileName', filters.fileName);
            }
            
            if (filters.subject.trim() !== '') {
                params.append('subject', filters.subject);
            }
            
            if (filters.description.trim() !== '') {
                params.append('description', filters.description);
            }

            const body = {
                fileCategories: filters.fileCategories,
                fileTypes: filters.fileTypes,
                users: filters.users,
                partners: filters.partners,
                createdAtFrom: filters.createdAtFrom,
                createdAtTo: filters.createdAtTo
            };

            const queryString = params.toString();
            const url = `http://localhost:5000/api/v1/files/get-files-paginated/${currentPage}/${pageSize}/${company.companyId}${queryString ? `?${queryString}` : ''}`;

            const res = await axios.post(url, body, authObj);
            setFiles(res.data.files);
            setTotalPages(res.data.total_pages);
        } catch (error) {
            console.error('Error fetching files', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja fajlova.');
        } finally {
            setLoading(false);
        }
    };

    const fetchFileCategories = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/v1/fileCategories/get-file-categories/${company.companyId}`, authObj);
            setFileCategories(res.data.map(category => ({
                value: category.fileCategoryId,
                label: category.fileCategoryName
            })));
        } catch (error) {
            console.error('Error fetching file categories', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja kategorija fajlova.');
        }
    };

    const fetchFileTypes = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/v1/fileTypes/get-file-types/${company.companyId}`, authObj);
            setFileTypes(res.data.map(type => ({
                value: type.fileTypeId,
                label: type.fileTypeName
            })));
        } catch (error) {
            console.error('Error fetching file types', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja tipova fajlova.');
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/v1/users/get-users-by-company/${company.companyId}`, authObj);
            setUsers(res.data.map(user => ({
                value: user.userId,
                label: user.username
            })));
        } catch (error) {
            console.error('Error fetching users', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja korisnika.');
        }
    };

    const fetchNotes = async (fileId, page = 1) => {
        try {
            const params = new URLSearchParams();
            if (notesModal.filters?.value?.trim() !== '') {
                params.append('value', notesModal.filters?.value);
            }

            const queryString = params.toString();
            const url = `http://localhost:5000/api/v1/notes/get-notes-paginated/${page}/3/${fileId}${queryString ? `?${queryString}` : ''}`;

            const body = {
                users: notesModal.filters?.users
            };

            const res = await axios.post(url, body, authObj);
            setNotesModal(prev => ({
                ...prev,
                notes: res.data.notes,
                currentPage: page,
                totalPages: res.data.total_pages
            }));
        } catch (error) {
            console.error('Error fetching notes', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja bilješki.');
        }
    };

    const fetchComments = async (fileId, page = 1) => {
        try {
            const params = new URLSearchParams();
            if (commentsModal.filters?.value?.trim() !== '') {
                params.append('value', commentsModal.filters?.value);
            }

            const queryString = params.toString();
            const url = `http://localhost:5000/api/v1/comments/get-comments-paginated/${page}/3/${fileId}${queryString ? `?${queryString}` : ''}`;

            const body = {
                users: commentsModal.filters?.users
            };

            const res = await axios.post(url, body, authObj);
            setCommentsModal(prev => ({
                ...prev,
                comments: res.data.comments,
                currentPage: page,
                totalPages: res.data.total_pages
            }));
        } catch (error) {
            console.error('Error fetching comments', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja komentara.');
        }
    };

    const fetchHistory = async (fileId, page = 1) => {
        try {
            const url = `http://localhost:5000/api/v1/fileHistory/${page}/3/${fileId}`;
            const body = {
                fieldName: historyModal.filters?.fieldName,
                oldFieldValue: historyModal.filters?.oldFieldValue,
                newFieldValue: historyModal.filters?.newFieldValue,
                users: historyModal.filters?.users
            };

            const res = await axios.post(url, body, authObj);
            setHistoryModal(prev => ({
                ...prev,
                history: res.data.history,
                currentPage: page,
                totalPages: res.data.total_pages
            }));
        } catch (error) {
            console.error('Error fetching history', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja historije.');
        }
    };

    const handleNotesFilterChange = (e) => {
        const { name, value } = e.target;
        setNotesModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                [name]: value
            }
        }));
    };

    const handleNotesUserFilterChange = (selectedOptions) => {
        setNotesModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                users: selectedOptions ? selectedOptions.map(opt => opt.value) : []
            }
        }));
    };

    const handleCommentsFilterChange = (e) => {
        const { name, value } = e.target;
        setCommentsModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                [name]: value
            }
        }));
    };

    const handleCommentsUserFilterChange = (selectedOptions) => {
        setCommentsModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                users: selectedOptions ? selectedOptions.map(opt => opt.value) : []
            }
        }));
    };

    const handleHistoryFilterChange = (e) => {
        const { name, value } = e.target;
        setHistoryModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                [name]: value
            }
        }));
    };

    const handleHistoryUserFilterChange = (selectedOptions) => {
        setHistoryModal(prev => ({
            ...prev,
            filters: {
                ...prev.filters,
                users: selectedOptions ? selectedOptions.map(opt => opt.value) : []
            }
        }));
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setCurrentPage(1);
    };

    const handleCategoryFilterChange = (selectedOptions) => {
        setFilters(prev => ({
            ...prev,
            fileCategories: selectedOptions ? selectedOptions.map(opt => opt.value) : []
        }));
        setCurrentPage(1);
    };

    const handleTypeFilterChange = (selectedOptions) => {
        setFilters(prev => ({
            ...prev,
            fileTypes: selectedOptions ? selectedOptions.map(opt => opt.value) : []
        }));
        setCurrentPage(1);
    };

    const handleUserFilterChange = (selectedOptions) => {
        setFilters(prev => ({
            ...prev,
            users: selectedOptions ? selectedOptions.map(opt => opt.value) : []
        }));
        setCurrentPage(1);
    };

    const handlePartnerFilterChange = (selectedOptions) => {
        setFilters(prev => ({
            ...prev,
            partners: selectedOptions ? selectedOptions.map(opt => opt.value) : []
        }));
        setCurrentPage(1);
    };

    const handlePartnerChange = (selectedOptions) => {
        setForm(prev => ({
            ...prev,
            partners: selectedOptions ? selectedOptions.map(opt => opt.value) : []
        }));
    };

    const handleDateFilterChange = (e) => {
        const { name, value } = e.target;
        setDateFilterModal(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const applyDateFilter = () => {
        setFilters(prev => ({
            ...prev,
            createdAtFrom: dateFilterModal.createdAtFrom,
            createdAtTo: dateFilterModal.createdAtTo
        }));
        setDateFilterModal({ show: false, createdAtFrom: '', createdAtTo: '' });
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters({
            fileName: '',
            subject: '',
            description: '',
            fileCategories: [],
            fileTypes: [],
            users: [],
            partners: [],
            createdAtFrom: '',
            createdAtTo: ''
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCategoryChange = (selectedOption) => {
        setForm(prev => ({
            ...prev,
            fileCategoryId: selectedOption ? selectedOption.value : null
        }));
    };

    const handleTypeChange = (selectedOption) => {
        setForm(prev => ({
            ...prev,
            fileTypeId: selectedOption ? selectedOption.value : null
        }));
    };

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleEditFileChange = (e) => {
        setSelectedEditFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('subject', form.subject);
            formData.append('description', form.description);
            formData.append('fileCategoryId', form.fileCategoryId);
            formData.append('fileTypeId', form.fileTypeId);
            formData.append('userId', user.userId);
            formData.append('companyId', company.companyId);
            form.partners.forEach(partnerId => {
                formData.append('partners[]', partnerId);
            });

            const res = await axios.post('http://localhost:5000/api/v1/files', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            await fetchFiles();
            setShowModal(false);
            resetForm();
            toast.success(res.data.message || 'Fajl uspješno dodan!');
        } catch (error) {
            console.error('Error creating file', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja fajla!');
        } finally {
            setIsUploading(false);
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            if (selectedEditFile) {
                formData.append('file', selectedEditFile);
            }
            formData.append('fileId', editModal.file.fileId);
            formData.append('subject', form.subject);
            formData.append('description', form.description);
            formData.append('fileCategoryId', form.fileCategoryId);
            formData.append('fileTypeId', form.fileTypeId);
            formData.append('userId', user.userId);
            formData.append('companyId', company.companyId);
            form.partners.forEach(partnerId => {
                formData.append('partners[]', partnerId);
            });

            const res = await axios.put('http://localhost:5000/api/v1/files', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            await fetchFiles();
            setEditModal({ show: false, file: null });
            resetForm();
            toast.success(res.data.message || 'Fajl uspješno ažuriran!');
        } catch (error) {
            console.error('Error updating file', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja fajla!');
        }
    };

    const handleDelete = async () => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/v1/files/${deleteModal.file.fileId}`, authObj);
            await fetchFiles();
            setDeleteModal({ show: false, file: null });
            toast.success(res.data.message || 'Fajl uspješno obrisan!');
        } catch (error) {
            console.error('Error deleting file', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja fajla!');
        }
    };

    const handleAddNote = async () => {
        try {
            await axios.post('http://localhost:5000/api/v1/notes', {
                value: newNote,
                fileId: notesModal.file.fileId,
                userId: user.userId
            }, authObj);
            await fetchNotes(notesModal.file.fileId, notesModal.currentPage);
            setNewNote('');
            toast.success('Bilješka uspješno dodana!');
        } catch (error) {
            console.error('Error adding note', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja bilješke!');
        }
    };

    const handleAddComment = async () => {
        try {
            await axios.post('http://localhost:5000/api/v1/comments', {
                value: newComment,
                fileId: commentsModal.file.fileId,
                userId: user.userId
            }, authObj);
            await fetchComments(commentsModal.file.fileId, commentsModal.currentPage);
            setNewComment('');
            toast.success('Komentar uspješno dodan!');
        } catch (error) {
            console.error('Error adding comment', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja komentara!');
        }
    };

    const handleUpdateNote = async () => {
        try {
            await axios.put('http://localhost:5000/api/v1/notes', {
                noteId: editingNote.id,
                value: editingNote.value
            }, authObj);
            await fetchNotes(notesModal.file.fileId, notesModal.currentPage);
            setEditingNote({ id: null, value: '' });
            toast.success('Bilješka uspješno ažurirana!');
        } catch (error) {
            console.error('Error updating note', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja bilješke!');
        }
    };

    const handleUpdateComment = async () => {
        try {
            await axios.put('http://localhost:5000/api/v1/comments', {
                commentId: editingComment.id,
                value: editingComment.value
            }, authObj);
            await fetchComments(commentsModal.file.fileId, commentsModal.currentPage);
            setEditingComment({ id: null, value: '' });
            toast.success('Komentar uspješno ažuriran!');
        } catch (error) {
            console.error('Error updating comment', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja komentara!');
        }
    };

    const handleDeleteNote = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/v1/notes/${deleteNoteModal.noteId}`, authObj);
            await fetchNotes(notesModal.file.fileId, notesModal.currentPage);
            setDeleteNoteModal({ show: false, noteId: null });
            toast.success('Bilješka uspješno obrisana!');
        } catch (error) {
            console.error('Error deleting note', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja bilješke!');
        }
    };

    const handleDeleteComment = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/v1/comments/${deleteCommentModal.commentId}`, authObj);
            await fetchComments(commentsModal.file.fileId, commentsModal.currentPage);
            setDeleteCommentModal({ show: false, commentId: null });
            toast.success('Komentar uspješno obrisan!');
        } catch (error) {
            console.error('Error deleting comment', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja komentara!');
        }
    };

    const resetForm = () => {
        setForm({
            subject: '',
            description: '',
            fileCategoryId: null,
            fileTypeId: null,
            partners: []
        });
        setSelectedFile(null);
        setSelectedEditFile(null);
    };

    const openEditModal = (file) => {
        setForm({
            subject: file.subject,
            description: file.description,
            fileCategoryId: file.fileCategoryId,
            fileTypeId: file.fileTypeId,
            partners: file.partners?.map(p => p.partnerId) || []
        });
        setEditModal({ show: true, file });
        setActionsModal({ show: false, file: null });
    };

    const openNotesModal = async (file) => {
        setNotesModal({
            show: true,
            file,
            notes: [],
            currentPage: 1,
            totalPages: 1,
            filters: {
                value: '',
                userId: null
            }
        });
        await fetchNotes(file.fileId);
        setActionsModal({ show: false, file: null });
    };

    const openCommentsModal = async (file) => {
        setCommentsModal({
            show: true,
            file,
            comments: [],
            currentPage: 1,
            totalPages: 1,
            filters: {
                value: '',
                userId: null
            }
        });
        await fetchComments(file.fileId);
        setActionsModal({ show: false, file: null });
    };

    const openHistoryModal = async (file) => {
        setHistoryModal({
            show: true,
            file,
            history: [],
            currentPage: 1,
            totalPages: 1,
            filters: {
                fieldName: '',
                oldFieldValue: '',
                newFieldValue: '',
                users: []
            }
        });
        await fetchHistory(file.fileId);
        setActionsModal({ show: false, file: null });
    };

    const handleCloseCreateModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleCloseEditModal = () => {
        setEditModal({ show: false, file: null });
        resetForm();
    };

    const handleCloseNotesModal = () => {
        setNotesModal({ show: false, file: null, notes: [], currentPage: 1, totalPages: 1 });
        setNewNote('');
        setEditingNote({ id: null, value: '' });
    };

    const handleCloseCommentsModal = () => {
        setCommentsModal({ show: false, file: null, comments: [], currentPage: 1, totalPages: 1 });
        setNewComment('');
        setEditingComment({ id: null, value: '' });
    };

    const handleCloseHistoryModal = () => {
        setHistoryModal({ show: false, file: null, history: [], currentPage: 1, totalPages: 1 });
    };

    const handleFileAction = (file) => {
        if (file.mimetype === 'application/pdf') {
            setPdfModal({ show: true, url: file.url, fileName: file.fileName });
        } else {
            forceDownload(file.url, file.fileName);
        }
        setActionsModal({ show: false, file: null });
    };

    const forceDownload = (url, fileName) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        if (notesModal.show && notesModal.file) {
            setNotesModal(prev => ({ ...prev, currentPage: 1 }));
            fetchNotes(notesModal.file.fileId, 1);
        }
    }, [notesModal.filters]);

    useEffect(() => {
        if (commentsModal.show && commentsModal.file) {
            setCommentsModal(prev => ({
                ...prev,
                currentPage: 1
            }));
            fetchComments(commentsModal.file.fileId, 1);
        }
    }, [commentsModal.filters]);

    useEffect(() => {
        if (historyModal.show && historyModal.file) {
            setHistoryModal(prev => ({
                ...prev,
                currentPage: 1
            }));
            fetchHistory(historyModal.file.fileId, 1);
        }
    }, [historyModal.filters]);

    return (
        <>
            <Navbar />
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <div className="d-flex align-items-center gap-3">
                        <h2 className="mb-2 mb-md-0">Fajlovi</h2>
                        <div style={{ width: '250px' }}>
                            <Select
                                options={partners}
                                isMulti
                                placeholder="Filter po partneru..."
                                onChange={handlePartnerFilterChange}
                                value={partners.filter(partner => filters.partners.includes(partner.value))}
                            />
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-outline-secondary" 
                            onClick={resetFilters}
                            title="Resetuj filtere"
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            <span className="d-none d-md-inline ms-1">Resetuj filtere</span>
                        </button>
                        <button 
                            className="btn btn-outline-primary" 
                            onClick={() => setDateFilterModal({ show: true, createdAtFrom: '', createdAtTo: '' })}
                            title="Filter po datumu"
                        >
                            <i className="bi bi-calendar"></i>
                            <span className="d-none d-md-inline ms-1">Filter po datumu</span>
                        </button>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            <i className="bi bi-plus-lg d-md-none"></i>
                            <span className="d-none d-md-inline">Dodaj novi fajl</span>
                        </button>
                    </div>
                </div>

                <div className="table-responsive" style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="table table-striped" style={{ minWidth: '100%' }}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>
                                    Naziv fajla
                                    <input
                                        type="text"
                                        name="fileName"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.fileName}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th>
                                    Naslov
                                    <input
                                        type="text"
                                        name="subject"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.subject}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th>
                                    Opis
                                    <input
                                        type="text"
                                        name="description"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.description}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th>
                                    Kategorija
                                    <Select
                                        className="mt-1"
                                        options={fileCategories}
                                        isClearable
                                        isMulti
                                        placeholder="Filter..."
                                        onChange={handleCategoryFilterChange}
                                        value={fileCategories.filter(cat => filters.fileCategories.includes(cat.value))}
                                        styles={{
                                            control: (provided) => ({
                                                ...provided,
                                                minHeight: '30px',
                                                height: '30px',
                                                fontSize: '14px'
                                            }),
                                            dropdownIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            clearIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            valueContainer: (provided) => ({
                                                ...provided,
                                                height: '30px',
                                                padding: '0 6px'
                                            }),
                                            input: (provided) => ({
                                                ...provided,
                                                margin: '0px',
                                            }),
                                            indicatorsContainer: (provided) => ({
                                                ...provided,
                                                height: '30px'
                                            })
                                        }}
                                    />
                                </th>
                                <th>
                                    Tip
                                    <Select
                                        className="mt-1"
                                        options={fileTypes}
                                        isClearable
                                        isMulti
                                        placeholder="Filter..."
                                        onChange={handleTypeFilterChange}
                                        value={fileTypes.filter(type => filters.fileTypes.includes(type.value))}
                                        styles={{
                                            control: (provided) => ({
                                                ...provided,
                                                minHeight: '30px',
                                                height: '30px',
                                                fontSize: '14px'
                                            }),
                                            dropdownIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            clearIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            valueContainer: (provided) => ({
                                                ...provided,
                                                height: '30px',
                                                padding: '0 6px'
                                            }),
                                            input: (provided) => ({
                                                ...provided,
                                                margin: '0px',
                                            }),
                                            indicatorsContainer: (provided) => ({
                                                ...provided,
                                                height: '30px'
                                            })
                                        }}
                                    />
                                </th>
                                <th>
                                    Kreirao
                                    <Select
                                        className="mt-1"
                                        options={users}
                                        isClearable
                                        isMulti
                                        placeholder="Filter..."
                                        onChange={handleUserFilterChange}
                                        value={users.filter(user => filters.users.includes(user.value))}
                                        styles={{
                                            control: (provided) => ({
                                                ...provided,
                                                minHeight: '30px',
                                                height: '30px',
                                                fontSize: '14px'
                                            }),
                                            dropdownIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            clearIndicator: (provided) => ({
                                                ...provided,
                                                padding: '4px'
                                            }),
                                            valueContainer: (provided) => ({
                                                ...provided,
                                                height: '30px',
                                                padding: '0 6px'
                                            }),
                                            input: (provided) => ({
                                                ...provided,
                                                margin: '0px',
                                            }),
                                            indicatorsContainer: (provided) => ({
                                                ...provided,
                                                height: '30px'
                                            })
                                        }}
                                    />
                                </th>
                                <th>Datum</th>
                                <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="text-center">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : files?.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center">Nema fajlova</td>
                                </tr>
                            ) : (
                                files?.map((file, index) => (
                                    <tr key={file.fileId}>
                                        <td>{index + 1}</td>
                                        <td>{file.fileName}</td>
                                        <td>{file.subject}</td>
                                        <td>{file.description}</td>
                                        <td>{file.filecategory?.fileCategoryName}</td>
                                        <td>{file.filetype?.fileTypeName}</td>
                                        <td>{file.userFileCreated?.username}</td>
                                        <td>{new Date(file.createdAt).toLocaleString()}</td>
                                        <td>
                                            <button 
                                                className="btn btn-outline-primary btn-sm" 
                                                onClick={() => setActionsModal({ show: true, file })}
                                                title="Akcije"
                                            >
                                                <i className="bi bi-gear"></i>
                                            </button>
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
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Dodaj novi fajl</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseCreateModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Fajl</label>
                                            <input 
                                                type="file" 
                                                className="form-control" 
                                                onChange={handleFileChange} 
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Naslov</label>
                                            <input 
                                                type="text" 
                                                name="subject" 
                                                className="form-control" 
                                                value={form.subject} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Opis</label>
                                            <textarea 
                                                name="description" 
                                                className="form-control" 
                                                value={form.description} 
                                                onChange={handleChange} 
                                                rows="3"
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Kategorija</label>
                                            <Select
                                                options={fileCategories}
                                                onChange={handleCategoryChange}
                                                value={fileCategories.find(cat => cat.value === form.fileCategoryId)}
                                                placeholder="Odaberite kategoriju..."
                                                isClearable
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Tip</label>
                                            <Select
                                                options={fileTypes}
                                                onChange={handleTypeChange}
                                                value={fileTypes.find(type => type.value === form.fileTypeId)}
                                                placeholder="Odaberite tip fajla..."
                                                isClearable
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Partneri</label>
                                            <Select
                                                options={partners}
                                                onChange={handlePartnerChange}
                                                value={partners.filter(partner => form.partners.includes(partner.value))}
                                                placeholder="Odaberite partnere..."
                                                isMulti
                                                isClearable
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
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <form onSubmit={handleEditSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Uredi fajl</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseEditModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Trenutni fajl: {editModal.file.fileName}</label>
                                            <input 
                                                type="file" 
                                                className="form-control mt-2" 
                                                onChange={handleEditFileChange} 
                                            />
                                            <small className="text-muted">Ako želite promijeniti fajl, odaberite novi fajl iznad.</small>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Naslov</label>
                                            <input 
                                                type="text" 
                                                name="subject" 
                                                className="form-control" 
                                                value={form.subject} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Opis</label>
                                            <textarea 
                                                name="description" 
                                                className="form-control" 
                                                value={form.description} 
                                                onChange={handleChange} 
                                                rows="3"
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Kategorija</label>
                                            <Select
                                                options={fileCategories}
                                                onChange={handleCategoryChange}
                                                value={fileCategories.find(cat => cat.value === form.fileCategoryId)}
                                                placeholder="Odaberite kategoriju..."
                                                isClearable
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Tip</label>
                                            <Select
                                                options={fileTypes}
                                                onChange={handleTypeChange}
                                                value={fileTypes.find(type => type.value === form.fileTypeId)}
                                                placeholder="Odaberite tip fajla..."
                                                isClearable
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label">Partneri</label>
                                            <Select
                                                options={partners}
                                                onChange={handlePartnerChange}
                                                value={partners.filter(partner => form.partners.includes(partner.value))}
                                                placeholder="Odaberite partnere..."
                                                isMulti
                                                isClearable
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
                        onClick={() => setDeleteModal({ show: false, file: null })}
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
                                    <button type="button" className="btn-close" onClick={() => setDeleteModal({ show: false, file: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati fajl <strong>{deleteModal.file.fileName}</strong>?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ show: false, file: null })}>Otkaži</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDelete}>Obriši</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {notesModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={handleCloseNotesModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Bilješke za fajl: {notesModal.file.subject}</h5>
                                    <button type="button" className="btn-close" onClick={handleCloseNotesModal}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editingNote.id ? editingNote.value : newNote}
                                                onChange={(e) => editingNote.id 
                                                    ? setEditingNote({...editingNote, value: e.target.value}) 
                                                    : setNewNote(e.target.value)}
                                                placeholder={editingNote.id ? "Uredi bilješku..." : "Dodaj novu bilješku..."}
                                            />
                                            {editingNote.id ? (
                                                <>
                                                    <button 
                                                        className="btn btn-primary" 
                                                        onClick={handleUpdateNote}
                                                    >
                                                        Uredi
                                                    </button>
                                                    <button 
                                                        className="btn btn-secondary" 
                                                        onClick={() => setEditingNote({ id: null, value: '' })}
                                                    >
                                                        Otkaži
                                                    </button>
                                                </>
                                            ) : (
                                                <button 
                                                    className="btn btn-primary" 
                                                    onClick={handleAddNote}
                                                >
                                                    Dodaj
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <div className="row">
                                            <div className="col-md-6">
                                                <label className="form-label">Sadržaj</label>
                                                <input
                                                    type="text"
                                                    name="value"
                                                    className="form-control"
                                                    value={notesModal.filters?.value}
                                                    onChange={handleNotesFilterChange}
                                                    placeholder="Filter po sadržaju..."
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Kreirao</label>
                                                <Select
                                                    options={users}
                                                    onChange={handleNotesUserFilterChange}
                                                    value={users.filter(user => notesModal.filters.users?.includes(user.value))}
                                                    placeholder="Filter po korisniku..."
                                                    isMulti
                                                    isClearable
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    {notesModal.notes.length === 0 ? (
                                        <p className="text-center">Nema bilješki</p>
                                    ) : (
                                        <>
                                            {notesModal.notes.map(note => (
                                                <div key={note.noteId} className="card mb-3">
                                                    <div className="card-body">
                                                        <p className="card-text">{note.value}</p>
                                                        <div className="d-flex justify-content-between align-items-center">
                                                            <small className="text-muted">
                                                                {note.user.username}, {new Date(note.createdAt).toLocaleString()}
                                                            </small>
                                                            {
                                                                note.user.userId === user.userId ? <div>
                                                                <button 
                                                                    className="btn btn-sm btn-outline-warning me-2"
                                                                    onClick={() => setEditingNote({ id: note.noteId, value: note.value })}
                                                                >
                                                                    <i className="bi bi-pencil"></i>
                                                                </button>
                                                                <button 
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => setDeleteNoteModal({ show: true, noteId: note.noteId })}
                                                                >
                                                                    <i className="bi bi-trash"></i>
                                                                </button>
                                                            </div> : <></>
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <nav>
                                                <ul className="pagination justify-content-center">
                                                    <li className={`page-item ${notesModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchNotes(notesModal.file.fileId, 1)}
                                                        >
                                                            Prva
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${notesModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchNotes(notesModal.file.fileId, notesModal.currentPage - 1)}
                                                        >
                                                            Prethodna
                                                        </button>
                                                    </li>
                                                    <li className="page-item active">
                                                        <span className="page-link">
                                                            {notesModal.currentPage} / {notesModal.totalPages}
                                                        </span>
                                                    </li>
                                                    <li className={`page-item ${notesModal.currentPage === notesModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchNotes(notesModal.file.fileId, notesModal.currentPage + 1)}
                                                        >
                                                            Sljedeća
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${notesModal.currentPage === notesModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchNotes(notesModal.file.fileId, notesModal.totalPages)}
                                                        >
                                                            Posljednja
                                                        </button>
                                                    </li>
                                                </ul>
                                            </nav>
                                        </>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={handleCloseNotesModal}>Zatvori</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {commentsModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={handleCloseCommentsModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Komentari za fajl: {commentsModal.file.subject}</h5>
                                    <button type="button" className="btn-close" onClick={handleCloseCommentsModal}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editingComment.id ? editingComment.value : newComment}
                                                onChange={(e) => editingComment.id 
                                                    ? setEditingComment({...editingComment, value: e.target.value}) 
                                                    : setNewComment(e.target.value)}
                                                placeholder={editingComment.id ? "Uredi komentar..." : "Dodaj novi komentar..."}
                                            />
                                            {editingComment.id ? (
                                                <>
                                                    <button 
                                                        className="btn btn-primary" 
                                                        onClick={handleUpdateComment}
                                                    >
                                                        Uredi
                                                    </button>
                                                    <button 
                                                        className="btn btn-secondary" 
                                                        onClick={() => setEditingComment({ id: null, value: '' })}
                                                    >
                                                        Otkaži
                                                    </button>
                                                </>
                                            ) : (
                                                <button 
                                                    className="btn btn-primary" 
                                                    onClick={handleAddComment}
                                                >
                                                    Dodaj
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <div className="row">
                                            <div className="col-md-6">
                                                <label className="form-label">Sadržaj</label>
                                                <input
                                                    type="text"
                                                    name="value"
                                                    className="form-control"
                                                    value={commentsModal.filters?.value}
                                                    onChange={handleCommentsFilterChange}
                                                    placeholder="Filter po sadržaju..."
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label">Kreirao</label>
                                                <Select
                                                    options={users}
                                                    onChange={handleCommentsUserFilterChange}
                                                    value={users.filter(user => commentsModal.filters.users?.includes(user.value))}
                                                    placeholder="Filter po korisniku..."
                                                    isMulti
                                                    isClearable
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    {commentsModal.comments.length === 0 ? (
                                        <p className="text-center">Nema komentara</p>
                                    ) : (
                                        <>
                                            {commentsModal.comments.map(comment => (
                                                <div key={comment.commentId} className="card mb-3">
                                                    <div className="card-body">
                                                        <p className="card-text">{comment.value}</p>
                                                        <div className="d-flex justify-content-between align-items-center">
                                                            <small className="text-muted">
                                                                {comment.user.username}, {new Date(comment.createdAt).toLocaleString()}
                                                            </small>
                                                            {
                                                                comment.user.userId === user.userId ? <div>
                                                                <button 
                                                                    className="btn btn-sm btn-outline-warning me-2"
                                                                    onClick={() => setEditingComment({ id: comment.commentId, value: comment.value })}
                                                                >
                                                                    <i className="bi bi-pencil"></i>
                                                                </button>
                                                                <button 
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => setDeleteCommentModal({ show: true, commentId: comment.commentId })}
                                                                >
                                                                    <i className="bi bi-trash"></i>
                                                                </button>
                                                            </div> : <></>
                                                            }
                                                            
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <nav>
                                                <ul className="pagination justify-content-center">
                                                    <li className={`page-item ${commentsModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchComments(commentsModal.file.fileId, 1)}
                                                        >
                                                            Prva
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${commentsModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchComments(commentsModal.file.fileId, commentsModal.currentPage - 1)}
                                                        >
                                                            Prethodna
                                                        </button>
                                                    </li>
                                                    <li className="page-item active">
                                                        <span className="page-link">
                                                            {commentsModal.currentPage} / {commentsModal.totalPages}
                                                        </span>
                                                    </li>
                                                    <li className={`page-item ${commentsModal.currentPage === commentsModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchComments(commentsModal.file.fileId, commentsModal.currentPage + 1)}
                                                        >
                                                            Sljedeća
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${commentsModal.currentPage === commentsModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchComments(commentsModal.file.fileId, commentsModal.totalPages)}
                                                        >
                                                            Posljednja
                                                        </button>
                                                    </li>
                                                </ul>
                                            </nav>
                                        </>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={handleCloseCommentsModal}>Zatvori</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {historyModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={handleCloseHistoryModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Historija fajla: {historyModal.file.subject}</h5>
                                    <button type="button" className="btn-close" onClick={handleCloseHistoryModal}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <div className="row">
                                            <div className="col-md-4">
                                                <label className="form-label">Naziv polja</label>
                                                <input
                                                    type="text"
                                                    name="fieldName"
                                                    className="form-control"
                                                    value={historyModal.filters.fieldName}
                                                    onChange={handleHistoryFilterChange}
                                                    placeholder="Filter po nazivu polja..."
                                                />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label">Stara vrijednost polja</label>
                                                <input
                                                    type="text"
                                                    name="oldFieldValue"
                                                    className="form-control"
                                                    value={historyModal.filters.oldFieldValue}
                                                    onChange={handleHistoryFilterChange}
                                                    placeholder="Filter po staroj vrijednosti..."
                                                />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label">Nova vrijednost polja</label>
                                                <input
                                                    type="text"
                                                    name="newFieldValue"
                                                    className="form-control"
                                                    value={historyModal.filters.newFieldValue}
                                                    onChange={handleHistoryFilterChange}
                                                    placeholder="Filter po novoj vrijednosti..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Kreirao</label>
                                        <Select
                                            options={users}
                                            onChange={handleHistoryUserFilterChange}
                                            value={users.filter(user => historyModal.filters.users?.includes(user.value))}
                                            placeholder="Filter po korisniku..."
                                            isMulti
                                            isClearable
                                        />
                                    </div>
                                    {historyModal.history.length === 0 ? (
                                        <p className="text-center">Nema historije</p>
                                    ) : (
                                        <>
                                            {historyModal.history.map(history => (
                                                <div key={history.fileHistoryId} className="card mb-3">
                                                    <div className="card-body">
                                                        <div className="d-flex justify-content-between">
                                                            <div>
                                                                <p className="mb-1"><strong>Polje:</strong> {history.fieldName}</p>
                                                                <p className="mb-1"><strong>Stara vrijednost:</strong> {history.oldFieldValue}</p>
                                                                <p className="mb-1"><strong>Nova vrijednost:</strong> {history.newFieldValue}</p>
                                                            </div>
                                                            <small className="text-muted">
                                                                {history.user.username}, {new Date(history.createdAt).toLocaleString()}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <nav>
                                                <ul className="pagination justify-content-center">
                                                    <li className={`page-item ${historyModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchHistory(historyModal.file.fileId, 1)}
                                                        >
                                                            Prva
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${historyModal.currentPage === 1 ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchHistory(historyModal.file.fileId, historyModal.currentPage - 1)}
                                                        >
                                                            Prethodna
                                                        </button>
                                                    </li>
                                                    <li className="page-item active">
                                                        <span className="page-link">
                                                            {historyModal.currentPage} / {historyModal.totalPages}
                                                        </span>
                                                    </li>
                                                    <li className={`page-item ${historyModal.currentPage === historyModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchHistory(historyModal.file.fileId, historyModal.currentPage + 1)}
                                                        >
                                                            Sljedeća
                                                        </button>
                                                    </li>
                                                    <li className={`page-item ${historyModal.currentPage === historyModal.totalPages ? 'disabled' : ''}`}>
                                                        <button 
                                                            className="page-link" 
                                                            onClick={() => fetchHistory(historyModal.file.fileId, historyModal.totalPages)}
                                                        >
                                                            Posljednja
                                                        </button>
                                                    </li>
                                                </ul>
                                            </nav>
                                        </>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={handleCloseHistoryModal}>Zatvori</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {deleteNoteModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setDeleteNoteModal({ show: false, noteId: null })}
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
                                    <button type="button" className="btn-close" onClick={() => setDeleteNoteModal({ show: false, noteId: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati ovu bilješku?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteNoteModal({ show: false, noteId: null })}>Otkaži</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDeleteNote}>Obriši</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {deleteCommentModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setDeleteCommentModal({ show: false, commentId: null })}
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
                                    <button type="button" className="btn-close" onClick={() => setDeleteCommentModal({ show: false, commentId: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati ovaj komentar?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteCommentModal({ show: false, commentId: null })}>Otkaži</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDeleteComment}>Obriši</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {pdfModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setPdfModal({ show: false, url: '', fileName: '' })}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog modal-xl">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">{pdfModal.fileName}</h5>
                                    <button 
                                        type="button" 
                                        className="btn-close" 
                                        onClick={() => setPdfModal({ show: false, url: '', fileName: '' })}
                                    ></button>
                                </div>
                                <div className="modal-body" style={{ height: '90vh' }}>
                                    <iframe 
                                        src={pdfModal.url} 
                                        style={{ width: '100%', height: '100%', border: 'none' }}
                                        title="PDF Viewer"
                                    >
                                        <p>Your browser does not support iframes. <a href={pdfModal.url} target="_blank" rel="noopener noreferrer">Click here to view the PDF</a></p>
                                    </iframe>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {dateFilterModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setDateFilterModal({ show: false, createdAtFrom: '', createdAtTo: '' })}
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
                                    <h5 className="modal-title">Filter po datumu</h5>
                                    <button type="button" className="btn-close" onClick={() => setDateFilterModal({ show: false, createdAtFrom: '', createdAtTo: '' })}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Od datuma</label>
                                        <input
                                            type="date"
                                            name="createdAtFrom"
                                            className="form-control"
                                            value={dateFilterModal.createdAtFrom}
                                            onChange={handleDateFilterChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Do datuma</label>
                                        <input
                                            type="date"
                                            name="createdAtTo"
                                            className="form-control"
                                            value={dateFilterModal.createdAtTo}
                                            onChange={handleDateFilterChange}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDateFilterModal({ show: false, createdAtFrom: '', createdAtTo: '' })}>Otkaži</button>
                                    <button type="button" className="btn btn-primary" onClick={applyDateFilter}>Primjeni</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {actionsModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setActionsModal({ show: false, file: null })}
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
                                    <h5 className="modal-title">Akcije za fajl: {actionsModal.file.fileName}</h5>
                                    <button type="button" className="btn-close" onClick={() => setActionsModal({ show: false, file: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="d-grid gap-2">
                                        <button 
                                            className="btn btn-outline-primary" 
                                            onClick={() => handleFileAction(actionsModal.file)}
                                        >
                                            <i className={actionsModal.file.mimetype === 'application/pdf' ? 'bi bi-eye me-2' : 'bi bi-download me-2'}></i>
                                            {actionsModal.file.mimetype === 'application/pdf' ? 'Pregled' : 'Preuzmi'}
                                        </button>
                                        <button 
                                            className="btn btn-outline-info" 
                                            onClick={() => openNotesModal(actionsModal.file)}
                                        >
                                            <i className="bi bi-journal-text me-2"></i>
                                            Bilješke
                                        </button>
                                        <button 
                                            className="btn btn-outline-secondary" 
                                            onClick={() => openCommentsModal(actionsModal.file)}
                                        >
                                            <i className="bi bi-chat-left-text me-2"></i>
                                            Komentari
                                        </button>
                                        <button 
                                            className="btn btn-outline-success" 
                                            onClick={() => openHistoryModal(actionsModal.file)}
                                        >
                                            <i className="bi bi-clock-history me-2"></i>
                                            Historija fajla
                                        </button>
                                        <button 
                                            className="btn btn-outline-warning" 
                                            onClick={() => openEditModal(actionsModal.file)}
                                        >
                                            <i className="bi bi-pencil me-2"></i>
                                            Uredi
                                        </button>
                                        <button 
                                            className="btn btn-outline-danger" 
                                            onClick={() => {
                                                setActionsModal({ show: false, file: null });
                                                setDeleteModal({ show: true, file: actionsModal.file });
                                            }}
                                        >
                                            <i className="bi bi-trash me-2"></i>
                                            Obriši
                                        </button>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setActionsModal({ show: false, file: null })}>Zatvori</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {isUploading && (
    <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2000
    }}>
        <div className="spinner-border text-light" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Uploading...</span>
        </div>
        <span className="text-light ms-3">Kreiranje fajla u tijeku...</span>
    </div>
)}

{isUploading && (
    <style>
        {`
            body {
                overflow: hidden;
                pointer-events: none;
            }
            body * {
                pointer-events: none;
            }
        `}
    </style>
)}
        </>
    );
}

export default Files;