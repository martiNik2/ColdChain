import ShipmentCard from "@/components/ShipmentCard";
import type { Shipment } from "@/types/domain-types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUseNavigate = vi.fn();
const mockUseMatch = vi.fn();
const mockUseProfileInfo = vi.fn();

vi.mock("@/hooks/useProfileInfo", () => ({
	useProfileInfo: () => mockUseProfileInfo(),
}));

vi.mock("react-router", async (importOriginal) => {
	const actual = await importOriginal<typeof import("react-router")>();
	return {
		...actual,
		useNavigate: () => mockUseNavigate(),
		useMatch: (...args: Parameters<typeof actual.useMatch>) => mockUseMatch(...args),
	};
});

describe("ShipmentCard", () => {
	const testShipment = {
		id: "e14d5354-defc-4694-a492-83a5791a4da1",
		product: "Comirnaty 30mcg/0.3mL",
		lots: "lot1,lot2",
		doses: 200,
		origin: "central-store",
		destination: "pharmacy-1",
		logger_id: "0e984970-f387-4023-9e9b-54242d65f5df",
		expected_arrival: "2026-12-16T22:02:46.279660Z",
		state: "quarantined",
		excursion: true,
		arrival_temperature: 10.2,
		release_actor_id: undefined,
	} as Shipment;

	beforeEach(() => {
		vi.resetAllMocks();
		mockUseNavigate.mockReturnValue(vi.fn());
		mockUseMatch.mockReturnValue(null);
	});

	it("tests the functionality of shipment card", async () => {
		const nav = vi.fn();
		mockUseProfileInfo.mockReturnValue({ mainRole: "receiver" });
		mockUseNavigate.mockReturnValue(nav);

		render(
			<MemoryRouter initialEntries={["/shipments"]}>
				<ShipmentCard
					shipment={testShipment}
					onDispatch={vi.fn()}
					onReceive={vi.fn()}
					onReview={vi.fn()}
				/>
			</MemoryRouter>
		);

		expect(screen.getByText(/quarantined/i)).toBeInTheDocument();
		expect(screen.getByText(/details/i)).toBeInTheDocument();

		const user = userEvent.setup();
		await user.click(screen.getByRole("button", { name: /view details/i }));
		expect(nav).toHaveBeenCalledWith(expect.stringContaining("shipments"));
	});

	it("tests the dispatch button for dispatchers", async () => {
		const onDispatch = vi.fn();
		const user = userEvent.setup();
		const createShipment = {
			...testShipment,
			state: "created",
		} as Shipment;

		mockUseProfileInfo.mockReturnValue({ mainRole: "dispatcher" });

		render(
			<MemoryRouter initialEntries={["/shipments"]}>
				<ShipmentCard
					shipment={createShipment}
					onDispatch={onDispatch}
					onReceive={vi.fn()}
					onReview={vi.fn()}
				/>
			</MemoryRouter>
		);

		expect(screen.getByText(/details/i)).toBeInTheDocument();

		const dispatch = screen.getByRole("button", { name: /dispatch/i });
		expect(dispatch).toBeInTheDocument();

		await user.click(dispatch);
		expect(onDispatch).toHaveBeenCalledWith(testShipment.id);
	});
});