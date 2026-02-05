 import { useState } from 'react';
 import { X, AlertCircle } from 'lucide-react';
 import { useAuth } from '@/hooks/useAuth';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import { toast } from 'sonner';
 import { z } from 'zod';
 
 const loginSchema = z.object({
   email: z.string().email('Email inválido'),
   password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
 });
 
 const registerSchema = z.object({
   name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
   email: z.string().email('Email inválido'),
   password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
 });
 
 interface AuthModalProps {
   isOpen: boolean;
   onClose: () => void;
   onSuccess?: () => void;
   message?: string;
 }
 
 export function AuthModal({ isOpen, onClose, onSuccess, message }: AuthModalProps) {
   const [tab, setTab] = useState<'login' | 'register'>('login');
   const [showReset, setShowReset] = useState(false);
   const [loading, setLoading] = useState(false);
   const { signIn, signUp, resetPassword } = useAuth();
 
   // Form states
   const [loginEmail, setLoginEmail] = useState('');
   const [loginPassword, setLoginPassword] = useState('');
   const [registerName, setRegisterName] = useState('');
   const [registerEmail, setRegisterEmail] = useState('');
   const [registerPassword, setRegisterPassword] = useState('');
   const [resetEmail, setResetEmail] = useState('');
 
   if (!isOpen) return null;
 
   const handleLogin = async (e: React.FormEvent) => {
     e.preventDefault();
     
     const validation = loginSchema.safeParse({ email: loginEmail, password: loginPassword });
     if (!validation.success) {
       toast.error(validation.error.errors[0].message);
       return;
     }
 
     setLoading(true);
     const { error } = await signIn(loginEmail, loginPassword);
     setLoading(false);
 
     if (error) {
       toast.error(error.message);
       return;
     }
 
     toast.success('Login efetuado!');
     onClose();
     onSuccess?.();
   };
 
   const handleRegister = async (e: React.FormEvent) => {
     e.preventDefault();
     
     const validation = registerSchema.safeParse({ 
       name: registerName, 
       email: registerEmail, 
       password: registerPassword 
     });
     if (!validation.success) {
       toast.error(validation.error.errors[0].message);
       return;
     }
 
     setLoading(true);
     const { error } = await signUp(registerEmail, registerPassword, registerName);
     setLoading(false);
 
     if (error) {
       toast.error(error.message);
       return;
     }
 
     toast.success('Conta criada! Verifique seu e-mail para confirmar.');
     setTab('login');
   };
 
   const handleResetPassword = async (e: React.FormEvent) => {
     e.preventDefault();
     
     if (!resetEmail) {
       toast.error('Digite seu e-mail');
       return;
     }
 
     setLoading(true);
     const { error } = await resetPassword(resetEmail);
     setLoading(false);
 
     if (error) {
       toast.error(error.message);
       return;
     }
 
     toast.success('Link enviado! Verifique seu e-mail.');
     setShowReset(false);
   };
 
   return (
     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in-up">
       <div className="relative w-full max-w-md glass-panel rounded-3xl border border-border shadow-2xl overflow-hidden">
         <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
           <X className="w-5 h-5" />
         </button>
         
         <div className="p-8">
           {message && (
             <div className="mb-6 bg-primary/10 border border-primary/20 p-4 rounded-xl flex items-start gap-3">
               <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
               <p className="text-sm text-primary">{message}</p>
             </div>
           )}
 
           {!showReset ? (
             <>
               <div className="flex gap-6 border-b border-border mb-6">
                 <button
                   onClick={() => setTab('login')}
                   className={`pb-2 font-bold text-lg transition-all ${
                     tab === 'login' 
                       ? 'text-primary border-b-2 border-primary' 
                       : 'text-muted-foreground hover:text-foreground'
                   }`}
                 >
                   Entrar
                 </button>
                 <button
                   onClick={() => setTab('register')}
                   className={`pb-2 font-medium text-lg transition-all ${
                     tab === 'register' 
                       ? 'text-primary border-b-2 border-primary' 
                       : 'text-muted-foreground hover:text-foreground'
                   }`}
                 >
                   Criar Conta
                 </button>
               </div>
 
               {tab === 'login' ? (
                 <form onSubmit={handleLogin} className="space-y-5">
                   <div className="space-y-2">
                     <Label className="text-xs font-bold text-muted-foreground uppercase">E-mail</Label>
                     <Input
                       type="email"
                       value={loginEmail}
                       onChange={(e) => setLoginEmail(e.target.value)}
                       className="glass-input rounded-xl py-3 px-4"
                       placeholder="seu@email.com"
                       required
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-xs font-bold text-muted-foreground uppercase">Senha</Label>
                     <Input
                       type="password"
                       value={loginPassword}
                       onChange={(e) => setLoginPassword(e.target.value)}
                       className="glass-input rounded-xl py-3 px-4"
                       placeholder="••••••••"
                       required
                     />
                   </div>
                   <Button type="submit" className="w-full rounded-xl" disabled={loading}>
                     {loading ? <span className="loader" /> : 'Entrar'}
                   </Button>
                   <button
                     type="button"
                     onClick={() => setShowReset(true)}
                     className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                   >
                     Esqueci minha senha
                   </button>
                 </form>
               ) : (
                 <form onSubmit={handleRegister} className="space-y-5">
                   <div className="space-y-2">
                     <Label className="text-xs font-bold text-muted-foreground uppercase">Nome Completo</Label>
                     <Input
                       type="text"
                       value={registerName}
                       onChange={(e) => setRegisterName(e.target.value)}
                       className="glass-input rounded-xl py-3 px-4"
                       placeholder="Seu nome"
                       required
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-xs font-bold text-muted-foreground uppercase">E-mail</Label>
                     <Input
                       type="email"
                       value={registerEmail}
                       onChange={(e) => setRegisterEmail(e.target.value)}
                       className="glass-input rounded-xl py-3 px-4"
                       placeholder="seu@email.com"
                       required
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-xs font-bold text-muted-foreground uppercase">Senha</Label>
                     <Input
                       type="password"
                       value={registerPassword}
                       onChange={(e) => setRegisterPassword(e.target.value)}
                       className="glass-input rounded-xl py-3 px-4"
                       placeholder="••••••••"
                       required
                     />
                   </div>
                   <Button type="submit" className="w-full rounded-xl" disabled={loading}>
                     {loading ? <span className="loader" /> : 'Criar Conta'}
                   </Button>
                 </form>
               )}
             </>
           ) : (
             <form onSubmit={handleResetPassword} className="space-y-5">
               <p className="text-sm text-muted-foreground">
                 Digite seu e-mail para receber o link de recuperação.
               </p>
               <div className="space-y-2">
                 <Label className="text-xs font-bold text-muted-foreground uppercase">E-mail</Label>
                 <Input
                   type="email"
                   value={resetEmail}
                   onChange={(e) => setResetEmail(e.target.value)}
                   className="glass-input rounded-xl py-3 px-4"
                   placeholder="seu@email.com"
                   required
                 />
               </div>
               <Button type="submit" variant="secondary" className="w-full rounded-xl" disabled={loading}>
                 {loading ? <span className="loader" /> : 'Enviar Link'}
               </Button>
               <button
                 type="button"
                 onClick={() => setShowReset(false)}
                 className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
               >
                 Voltar
               </button>
             </form>
           )}
         </div>
       </div>
     </div>
   );
 }