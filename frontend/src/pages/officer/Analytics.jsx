import { useEffect, useState } from "react";
import { analytics } from "../../lib/api";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { MoreVertical, LayoutDashboard, AlertTriangle, CheckCircle, Clock, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function Analytics() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await analytics.get();
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-surface border-r border-border hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-accent">Community Hero</h1>
          <p className="text-xs text-textSecondary uppercase tracking-widest mt-1">Officer Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => navigate('/queue')}>
            <MoreVertical size={18} />
            Prioritized Queue
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 bg-gray-100 text-accent font-semibold">
            <LayoutDashboard size={18} />
            Analytics
          </Button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        <header className="mb-8">
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-textSecondary">Overview of community issues and departmental performance.</p>
        </header>

        {data ? (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><FileText size={24} /></div>
                <div>
                  <p className="text-textSecondary text-sm font-medium">Total Open</p>
                  <p className="text-2xl font-bold">{data.kpis.total_open}</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4">
                <div className="p-3 bg-green-100 text-green-600 rounded-lg"><CheckCircle size={24} /></div>
                <div>
                  <p className="text-textSecondary text-sm font-medium">Resolved This Week</p>
                  <p className="text-2xl font-bold">{data.kpis.resolved_this_week}</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 text-purple-600 rounded-lg"><Clock size={24} /></div>
                <div>
                  <p className="text-textSecondary text-sm font-medium">Avg. Resolution</p>
                  <p className="text-2xl font-bold">{data.kpis.avg_resolution_time_days} days</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-lg"><AlertTriangle size={24} /></div>
                <div>
                  <p className="text-textSecondary text-sm font-medium">Critical Issues</p>
                  <p className="text-2xl font-bold">{data.kpis.critical_issues}</p>
                </div>
              </Card>
            </div>

            {/* Charts Area */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="col-span-1 min-h-[300px] flex flex-col">
                <h3 className="font-bold mb-4">Issues by Category</h3>
                <div className="flex-1 flex flex-col justify-end gap-2">
                  {data.categories.map((cat, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-24 text-sm font-medium text-textSecondary">{cat.name}</div>
                      <div className="flex-1 bg-gray-100 h-6 rounded-md overflow-hidden relative">
                        <div 
                          className="absolute top-0 left-0 bottom-0 bg-accent"
                          style={{ width: `${Math.min(100, (cat.count / Math.max(1, data.kpis.total_open + data.kpis.resolved_this_week)) * 100)}%` }}
                        />
                      </div>
                      <div className="w-8 text-sm font-bold text-right">{cat.count}</div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="col-span-1 min-h-[300px] flex items-center justify-center bg-gray-50 border-dashed">
                <div className="text-center">
                  <LayoutDashboard className="mx-auto text-textSecondary mb-2" size={32} />
                  <p className="text-textSecondary font-medium">Heatmap Visualization</p>
                  <p className="text-sm text-textSecondary max-w-[200px] mx-auto mt-1">Available when demographic map data is connected.</p>
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 text-textSecondary animate-pulse">
            Loading analytics...
          </div>
        )}
      </main>
    </div>
  );
}
