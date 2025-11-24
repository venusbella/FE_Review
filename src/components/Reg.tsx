import React, { useState, type FormEvent, type ChangeEvent } from 'react'; 
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../apiClient'; 


interface RegisterFormData {
    name: string;
    email: string;
    password: string;
}

const Register: React.FC = () => {
    const [formData, setFormData] = useState<RegisterFormData>({ name: '', email: '', password: '' });
    const [message, setMessage] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false); 
    const navigate = useNavigate();


    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };


    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            await apiClient.post('/user', formData); 
            
            setMessage('Registro exitoso. Serás redirigido para iniciar sesión.');
            setTimeout(() => navigate('/login'), 2500); 

        } catch (err: any) {
            const errorMessage = err.response?.data?.message || 'Error al registrar el usuario. El email podría estar en uso.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="row justify-content-center mt-5 pt-5">
            <div className="col-md-8 col-lg-6 col-xl-5"> 
                <div className="card shadow-lg p-5">
                    <h2 className="card-title text-center mb-4" style={{ fontWeight: 800 }}>
                         <span style={{ color: 'var(--color-primary)' }}>//</span> CREAR CUENTA
                    </h2>
                    <p className="text-center mb-4" style={{ color: 'var(--color-muted)', fontWeight: 400 }}>
                        Únete a nuestra plataforma de reseñas.
                    </p>
                    <form onSubmit={handleSubmit}>
                        
                        <div className="mb-3">
                            <label className="form-label">Nombre:</label>
                            <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required disabled={loading} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Email:</label>
                            <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required disabled={loading} />
                        </div>
                        <div className="mb-4">
                            <label className="form-label">Contraseña:</label>
                            <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required disabled={loading} />
                        </div>

                        {error && <div className="alert alert-danger" role="alert">{error}</div>}
                        {message && <div className="alert alert-success" role="alert">{message}</div>}
                        
                        <button 
                            type="submit" 
                            className="btn btn-primary w-100 mb-3"
                            disabled={loading || !!message}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Registrando...
                                </>
                            ) : (
                                'Registrarse'
                            )}
                        </button>
                    </form>
                    <p className="text-center mt-3" style={{ color: 'var(--color-muted)' }}>
                        ¿Ya tienes una cuenta? <Link to="/login">Inicia Sesión</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;