import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BuildingStorefrontIcon, DatabaseIcon, UserCircleIcon, LockClosedIcon, ArrowRightIcon, GlobeIcon } from '../components/icons';

type PortalType = 'admin' | 'operator' | 'customer' | 'configurator';

const LoginScreen: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [portalType, setPortalType] = useState<PortalType>('operator');
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Pre-fill form for easier demonstration based on portal type
    setError('');
    if (portalType === 'admin') {
      setUsername('admin');
      setPassword('');
    } else if (portalType === 'operator') {
      setUsername('ahmed');
      setPassword('1234');
    } else if (portalType === 'customer') {
      setUsername('customer');
      setPassword('1234');
    } else if (portalType === 'configurator') {
      setUsername('Configurator');
      setPassword('Config@123');
    }
  }, [portalType]);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(username, password);
      if (user) {
        navigate('/');
      } else {
        setError('Invalid credentials for the selected portal.');
      }
    } catch (err) {
      setError('An error occurred during login.');
    } finally {
        setLoading(false);
    }
  };

  const portalConfig = {
    admin: {
      title: 'ADMIN SYSTEM ENTRY',
      userPlaceholder: 'ADMIN ID',
      passPlaceholder: 'ACCESS KEY',
    },
    operator: {
      title: 'OPERATOR SYSTEM ENTRY',
      userPlaceholder: 'OPERATOR ID',
      passPlaceholder: 'ACCESS KEY',
    },
    customer: {
      title: 'CUSTOMER PORTAL LOGIN',
      userPlaceholder: 'USERNAME',
      passPlaceholder: 'PASSWORD',
    },
    configurator: {
      title: 'CONFIGURATOR LOGIN',
      userPlaceholder: 'CONFIGURATOR ID',
      passPlaceholder: 'ACCESS KEY',
    }
  };

  const activeBtnClasses = "flex-1 bg-slate-700 text-white font-bold";
  const inactiveBtnClasses = "flex-1 bg-transparent text-slate-400 hover:bg-slate-800";

  return (
    <div className="grid md:grid-cols-2 min-h-screen font-sans">
      {/* Left Panel */}
      <div className="bg-[#1A2035] flex flex-col justify-center p-12 text-white">
        <div className="max-w-md mx-auto">
          <div className="mb-12">
            <h1 className="text-5xl font-black tracking-widest">NEXUS<span className="font-black text-amber-900 italic">CMMS</span></h1>
            <p className="text-sm tracking-[0.3em] text-slate-400 mt-1">THE NEXT IS US</p>
          </div>
          <h2 className="text-3xl font-bold tracking-wider mb-6">ENTERPRISE NODE</h2>
          <div className="bg-slate-800/50 border-2 border-blue-500 rounded-2xl p-4 flex items-center space-x-4">
            <div className="bg-blue-600 p-3 rounded-lg">
              <BuildingStorefrontIcon className="w-8 h-8" />
            </div>
            <div>
              <p className="font-bold text-lg">Nexus Demo Hub</p>
              <div className="flex space-x-2 mt-1">
                <span className="bg-slate-700 text-slate-300 text-xs font-semibold rounded-full px-2 py-0.5">DEMO HUB</span>
                <span className="bg-slate-700 text-slate-300 text-xs font-semibold rounded-full px-2 py-0.5">NEXUS_DEMO_PROD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="bg-gradient-to-b from-[#2A3045] to-[#1A2035] flex flex-col justify-center p-12 text-white">
        <div className="max-w-md mx-auto w-full">

          <div className="flex border border-slate-700 rounded-xl p-1 mb-8 text-sm transition-all duration-300">
            <button onClick={() => setPortalType('admin')} className={`py-2 rounded-lg transition-colors ${portalType === 'admin' ? activeBtnClasses : inactiveBtnClasses}`}>Admin</button>
            <button onClick={() => setPortalType('operator')} className={`py-2 rounded-lg transition-colors ${portalType === 'operator' ? activeBtnClasses : inactiveBtnClasses}`}>Operator</button>
            <button onClick={() => setPortalType('customer')} className={`py-2 rounded-lg transition-colors ${portalType === 'customer' ? activeBtnClasses : inactiveBtnClasses}`}>Customer</button>
            <button onClick={() => setPortalType('configurator')} className={`py-2 rounded-lg transition-colors ${portalType === 'configurator' ? activeBtnClasses : inactiveBtnClasses}`}>Configurator</button>
          </div>

          <h2 className="text-4xl font-bold tracking-wider italic">{portalConfig[portalType].title}</h2>
          <div className="flex items-center space-x-2 mt-2 text-slate-300 mb-8">
            <DatabaseIcon className="w-5 h-5" />
            <span>NEXUS DEMO HUB</span>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div className="relative">
              <UserCircleIcon className="w-6 h-6 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                className="w-full bg-black/20 border border-slate-600 rounded-xl pl-12 pr-4 py-4 text-white placeholder:text-slate-400 placeholder:tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={portalConfig[portalType].userPlaceholder}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="relative">
              <LockClosedIcon className="w-6 h-6 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="w-full bg-black/20 border border-slate-600 rounded-xl pl-12 pr-4 py-4 text-white placeholder:text-slate-400 placeholder:tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={portalConfig[portalType].passPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            {error && <p className="text-sm text-red-400">{error}</p>}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl px-8 py-4 text-white font-bold tracking-wider uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Initiating...' : 'Initiate System'}
                {!loading && <ArrowRightIcon className="w-5 h-5 ml-2" />}
              </button>
            </div>
          </form>

           <div className="text-center mt-12 text-slate-500 text-xs tracking-widest">
                <GlobeIcon className="w-4 h-4 inline-block mr-2" />
                <span>GLOBAL / EN / SA-EAST-1</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;