import React, { useState } from 'react';
import axios from 'axios';
import API_URL from '../config'; // Ensure this points to your backend URL
import { UserPlus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AdminRegister() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    try {
      await axios.post(`${API_URL}/register`, formData);
      setMessage(`Success! User '${username}' has been created.`);
      setUsername('');
      setPassword('');
    } catch (err) {
      console.error(err);
      setError('Error: Username might already be taken.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <Card className="w-full max-w-sm border-slate-700 bg-slate-800 text-white">
        
        <CardHeader className="items-center text-center">
          <div className="bg-emerald-500/20 p-3 rounded-full mb-2">
            <UserPlus className="h-8 w-8 text-emerald-500" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Panel</CardTitle>
          <CardDescription className="text-slate-400">
            Create new credentials for staff
          </CardDescription>
        </CardHeader>
        
        <CardContent className="grid gap-4">
          <form onSubmit={handleRegister} className="grid gap-4">
            
            <div className="grid gap-2">
              <Label htmlFor="username">New Username</Label>
              <Input 
                id="username" 
                type="text" 
                className="bg-slate-700 border-slate-600 text-white"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required 
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="password">New Password</Label>
              <Input 
                id="password" 
                type="text" // Visible text so you don't make typos when creating users
                className="bg-slate-700 border-slate-600 text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            {error && (
                <div className="flex items-center gap-2 text-sm text-red-400 bg-red-900/20 p-2 rounded">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {message && (
                <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-900/20 p-2 rounded">
                    <CheckCircle size={16} /> {message}
                </div>
            )}

            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create User"}
            </Button>

          </form>
        </CardContent>
      </Card>
    </div>
  )
}