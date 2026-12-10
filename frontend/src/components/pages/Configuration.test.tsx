import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Configuration from "./Configuration";

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  useQuery: vi.fn(),
  refetchSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("#/lib/auth/client", () => ({
  authClient: { useSession: mocks.useSession },
}));
vi.mock("#/lib/energy/generation/functions", () => ({ getLabels: vi.fn() }));
vi.mock("@tanstack/react-query", () => ({ useQuery: mocks.useQuery }));
vi.mock("@tanstack/react-router", () => ({
  Navigate: ({ to }: { to: string }) => <div>Navigate: {to}</div>,
}));

const search = { redirect: "/config" };
const user = { name: "Test user" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useSession.mockReturnValue({
    data: { user },
    error: null,
    isPending: false,
    isRefetching: false,
    refetch: mocks.refetchSession,
  });
  mocks.useQuery.mockReturnValue({
    data: { labels: [], error: "UNAUTHORIZED" },
    dataUpdatedAt: 1,
    error: null,
    isPending: false,
    isFetching: false,
    refetch: vi.fn(),
  });
});

afterEach(cleanup);

it("rechecks an unauthorized session before sending a cached user to login", () => {
  render(<Configuration search={search} />);
  expect(mocks.refetchSession).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Navigate: /login")).toBeNull();
});

it("navigates to login when the session recheck confirms there is no user", () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    data: null,
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.getByText("Navigate: /login")).toBeTruthy();
});

it("shows an error instead of navigating when the session recheck fails", () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    data: null,
    error: new Error("Network unavailable"),
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.queryByText("Navigate: /login")).toBeNull();
  expect(screen.getByText(/ログイン状態を確認できませんでした。/)).toBeTruthy();
  expect(mocks.refetchSession).toHaveBeenCalledTimes(1);
});

it("shows progress while rechecking and rechecks a later unauthorized response", () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    isRefetching: true,
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.getByRole("progressbar")).toBeTruthy();
  expect(screen.queryByText("Navigate: /login")).toBeNull();

  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    isRefetching: false,
  });
  mocks.useQuery.mockReturnValue({ ...mocks.useQuery(), dataUpdatedAt: 2 });
  view.rerender(<Configuration search={search} />);
  expect(mocks.refetchSession).toHaveBeenCalledTimes(2);
});

it("does not recheck the session for an ordinary API error", () => {
  mocks.useQuery.mockReturnValue({
    data: undefined,
    error: new Error("API unavailable"),
    isPending: false,
    isFetching: false,
    refetch: vi.fn(),
  });
  render(<Configuration search={search} />);
  expect(mocks.refetchSession).not.toHaveBeenCalled();
  expect(screen.queryByText("Navigate: /login")).toBeNull();
  expect(screen.getByText("API unavailable")).toBeTruthy();
});
