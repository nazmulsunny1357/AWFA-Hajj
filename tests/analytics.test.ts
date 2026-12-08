import { afterEach, describe, expect, it, vi } from "vitest";
import { track } from "@/lib/analytics";

afterEach(() => {
  vi.unstubAllGlobals();
  process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN = "";
});

describe("track", () => {
  it("does nothing when analytics is disabled", () => {
    const plausible = vi.fn();
    vi.stubGlobal("window", { plausible });

    track("call_click");

    expect(plausible).not.toHaveBeenCalled();
  });

  it("sends an event only when analytics is enabled", () => {
    const plausible = vi.fn();
    process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN = "agency.example.test";
    vi.stubGlobal("window", { plausible });

    track("booking_submit");

    expect(plausible).toHaveBeenCalledWith("booking_submit");
  });
});
