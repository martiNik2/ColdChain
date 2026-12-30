import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import HomePage from "./pages/Home";
import ShipmentsPage from "./pages/Shipments";
import CreateShipmentPage from "./pages/CreateShipment";
import LoggersPage from "./pages/Loggers";
import ErrorPage from "./pages/Error";
import { useAlert } from "./hooks/useAlert";
import Alert from "./components/Alert";
import AlertsPage from "./pages/Alerts";
import ShipmentDetails from "./pages/ShipmentDetails";

export default function App() {
	const alert = useAlert((state)=> state.alert)

	return (
		<div className="min-h-screen bg-slate-50">
			<Navbar />
			{alert &&
				<Alert
					key={alert.id}
					message={alert.message}
					title={alert.title}
					variant={alert.variant}/>
			}
			<main className="min-h-screen">
				<Routes>
					<Route path="/" element={<HomePage/>}/>	
					<Route path="/shipments">	
					 	<Route index element={<ShipmentsPage />} />
						<Route path="/shipments/create" element={<CreateShipmentPage />} />	
						<Route path="/shipments/:id" element={<ShipmentDetails />} />	
					</Route>
					<Route path="/loggers" element={<LoggersPage/>}/>	
					<Route path="/alerts" element={<AlertsPage/>}/>	
					<Route path="/*" element={
						<ErrorPage
							status_code={404}
							error_message="Not found"
							error_description="The page you are looking for was not found, try again?"
						/>
					}/>	
				</Routes>
			</main>
		</div>
	)	
}

