"use client";

import type { ToolCallMessagePartComponent, Toolkit } from "@assistant-ui/react";
import {
  CloudIcon,
  CloudRainIcon,
  CloudSnowIcon,
  DropletsIcon,
  MapPinIcon,
  SnowflakeIcon,
  SunIcon,
  ThermometerIcon,
  WindIcon,
  ZapIcon,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";
import { cn } from "@/lib/utils";

/**
 * Output of the backend `weatherTool` (apps/agents weather-tool `outputSchema`).
 * Presentation-owned: the tool result arrives as untyped JSON at runtime, so
 * this type only describes what the card renders — the `render` guard below
 * validates results before showing the card.
 */
type WeatherResult = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  conditions: string;
  location: string;
};

function WeatherIcon({ conditions, className }: { conditions?: string; className?: string }) {
  if (!conditions) return <CloudIcon className={className} />;
  const lower = conditions.toLowerCase();
  if (lower.includes("thunder")) return <ZapIcon className={className} />;
  if (lower.includes("snow") || lower.includes("grain"))
    return <CloudSnowIcon className={className} />;
  if (lower.includes("freezing")) return <SnowflakeIcon className={className} />;
  if (lower.includes("rain") || lower.includes("drizzle") || lower.includes("shower"))
    return <CloudRainIcon className={className} />;
  if (lower.includes("fog")) return <CloudIcon className={className} />;
  if (lower.includes("overcast") || lower.includes("cloudy"))
    return <CloudIcon className={className} />;
  if (lower.includes("clear") || lower.includes("sunny")) return <SunIcon className={className} />;
  return <CloudIcon className={className} />;
}

function isWeatherResult(result: unknown): result is WeatherResult {
  if (!result || typeof result !== "object") return false;
  return (
    "location" in result &&
    typeof result.location === "string" &&
    "conditions" in result &&
    typeof result.conditions === "string" &&
    ["temperature", "feelsLike", "humidity", "windSpeed"].every((key) => {
      const value: unknown = Reflect.get(result, key);
      return typeof value === "number" && Number.isFinite(value);
    })
  );
}

function WeatherCard({ data }: { data: WeatherResult }) {
  return (
    <Card className="w-full max-w-sm gap-0 py-0 shadow-sm">
      <CardHeader className="block bg-linear-to-br from-sky-500/10 to-blue-500/10 px-5 pt-4 pb-3 dark:from-sky-500/5 dark:to-blue-500/5">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-muted-foreground flex items-center gap-1.5">
              <MapPinIcon className="size-3.5" />
              <CardTitle className="text-sm">{data.location}</CardTitle>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-foreground text-4xl font-semibold tracking-tight">
                {Math.round(data.temperature)}
              </span>
              <span className="text-muted-foreground text-lg">°C</span>
            </div>
          </div>
          <WeatherIcon
            conditions={data.conditions}
            className="size-10 text-sky-500 dark:text-sky-400"
          />
        </div>
        <CardDescription className="mt-0.5">{data.conditions}</CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-3 divide-x border-t px-1 py-3 text-center">
        <Stat icon={ThermometerIcon} label="Feels like" value={`${Math.round(data.feelsLike)}°`} />
        <Stat icon={DropletsIcon} label="Humidity" value={`${data.humidity}%`} />
        <Stat icon={WindIcon} label="Wind" value={`${Math.round(data.windSpeed)} km/h`} />
      </CardContent>
    </Card>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-0.5", className)}>
      <Icon className="text-muted-foreground size-3.5" />
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="text-foreground text-sm font-medium">{value}</span>
    </div>
  );
}

const WeatherToolRender: ToolCallMessagePartComponent<{ location: string }, WeatherResult> = ({
  args,
  result,
  status,
  isError,
}) => {
  const isCancelled = status.type === "incomplete" && status.reason === "cancelled";
  const hasFailed = !isCancelled && (isError || status.type === "incomplete");
  const data = !hasFailed && !isCancelled && isWeatherResult(result) ? result : null;
  const isRunning = !data && !hasFailed && status.type === "running";
  const requiresAction = !data && status.type === "requires-action";
  const failed = hasFailed || (!data && !isRunning && !isCancelled && !requiresAction);
  const location = data?.location || (typeof args.location === "string" ? args.location : "");
  const label = isCancelled
    ? "Weather lookup cancelled"
    : failed
      ? "Couldn't fetch weather"
      : isRunning
        ? "Fetching weather"
        : requiresAction
          ? "Weather lookup waiting for action"
          : "Fetched weather";
  const title = `${label}${location ? ` for ${location}` : ""}`;
  const error = status.type === "incomplete" ? status.error : result;
  const errorMessage =
    typeof error === "string" && error.trim()
      ? error
      : "Weather data is unavailable. Please try again.";

  return (
    <Trace className="my-2" aria-live="polite">
      <TraceLine
        status={failed ? "error" : isRunning ? "running" : requiresAction ? "pending" : undefined}
        className={cn(isCancelled && "opacity-60")}
      >
        <TraceIcon>
          <CloudIcon />
        </TraceIcon>
        <TraceTitle title={title}>{title}</TraceTitle>
      </TraceLine>
      {data && <WeatherCard data={data} />}
      {failed && <p className="text-destructive text-sm">{errorMessage}</p>}
    </Trace>
  );
};

/**
 * Render-only toolkit for the weather assistant. `weatherTool` is defined and
 * executed by the Mastra agent (`type: "backend"`); this entry only attaches
 * UI to its tool-call parts — no schema is uploaded and nothing runs in the
 * browser. Register it once via `AuiConfig({ tools: Tools({ toolkit }) })`.
 */
export const weatherToolkit = {
  weatherTool: { type: "backend", render: WeatherToolRender },
} satisfies Toolkit;
