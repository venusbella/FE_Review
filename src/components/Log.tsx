import React, { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../apiClient'; 
import { useAuth } from '../context/AuthContext'; 

const Login: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false); 
    
    const navigate = useNavigate();
    const { login } = useAuth(); 

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await apiClient.post('/login', { email, password }); 
            const token = response.data.token;
            
            login(token); 
            navigate('/reseñas'); 

        } catch (err: any) {
            const errorMessage = err.response?.data?.message || 'Error de conexión o credenciales inválidas.';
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
                        <span style={{ color: 'var(--color-primary)' }}>//</span> INICIO DE SESIÓN
                    </h2>
                    <p className="text-center mb-4" style={{ color: 'var(--color-muted)', fontWeight: 400 }}>
                        Accede a tu cuenta para gestionar tus reseñas.
                    </p>
                    <form onSubmit={handleSubmit}>
                        
                        <div className="mb-3">
                            <label htmlFor="email" className="form-label">Email:</label>
                            <input 
                                type="email" 
                                id="email" 
                                className="form-control" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                required 
                                disabled={loading} 
                            />
                        </div>
                        
                        <div className="mb-4">
                            <label htmlFor="password" className="form-label">Contraseña:</label>
                            <input 
                                type="password" 
                                id="password" 
                                className="form-control" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                required 
                                disabled={loading} 
                            />
                        </div>
                        
                        {error && (
                            <div className="alert alert-danger text-center" role="alert">
                                {error}
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className="btn btn-primary w-100 mb-3"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Validando...
                                </>
                            ) : (
                                'Entrar al Sistema'
                            )}
                        </button>
                    </form>
                    
                    <p className="text-center mt-4" style={{ color: 'var(--color-muted)' }}>
                        ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;