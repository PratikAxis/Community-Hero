import { Building2, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import { auth } from "../../lib/api";

export function RoleSelector() {
  const navigate = useNavigate();

  const handleLogin = async (role) => {
    try {
      const res = await auth.login(role);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("name", res.data.name);
      localStorage.setItem("user_id", res.data.user_id);
      
      if (role === "citizen") {
        navigate("/feed");
      } else {
        navigate("/queue");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-textPrimary mb-4">Community Hero</h1>
          <p className="text-textSecondary text-lg">AI-powered community issue management platform</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Card 
            className="cursor-pointer hover:border-accent transition-colors text-center p-8 group"
            onClick={() => handleLogin("citizen")}
          >
            <div className="w-16 h-16 bg-blue-50 text-accent rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Users size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">I'm a Resident</h2>
            <p className="text-textSecondary">Report issues, track progress, and improve your neighborhood.</p>
          </Card>
          
          <Card 
            className="cursor-pointer hover:border-accent transition-colors text-center p-8 group"
            onClick={() => handleLogin("stakeholder")}
          >
            <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <Building2 size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Municipal Officer</h2>
            <p className="text-textSecondary">Manage queue, update status, and track analytics.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
