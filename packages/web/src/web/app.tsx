import { Route, Switch } from "wouter";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/index";
import AnalyticsPage from "./pages/analytics";
import ComposePage from "./pages/compose";
import SettingsPage from "./pages/settings";

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      <Sidebar />
      <main className="ml-[240px] flex-1 p-8 min-h-screen">
        <Switch>
          <Route path="/" component={DashboardPage} />
          <Route path="/analytics" component={AnalyticsPage} />
          <Route path="/compose" component={ComposePage} />
          <Route path="/settings" component={SettingsPage} />
        </Switch>
      </main>
    </div>
  );
}
