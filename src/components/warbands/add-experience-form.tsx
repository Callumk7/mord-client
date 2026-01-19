import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
	adjustWarbandExperienceFn,
	campaignWarbandsQueryOptions,
	getCampaignWarbandsWithWarriorsOptions,
	warbandKeys,
} from "~/api/warbands";
import type { Warband } from "~/db/schema";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface AddExperienceFormProps {
	warband: Warband;
	onSuccess?: () => void;
}

export function AddExperienceForm({
	warband,
	onSuccess,
}: AddExperienceFormProps) {
	const queryClient = useQueryClient();
	const [experienceDelta, setExperienceDelta] = useState(0);

	const mutation = useMutation({
		mutationFn: adjustWarbandExperienceFn,
		onSuccess: () => {
			queryClient.invalidateQueries(
				campaignWarbandsQueryOptions(warband.campaignId),
			);
			queryClient.invalidateQueries(
				getCampaignWarbandsWithWarriorsOptions(warband.campaignId),
			);
			queryClient.invalidateQueries({
				queryKey: warbandKeys.detail(warband.id),
			});
			setExperienceDelta(0);
			onSuccess?.();
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (experienceDelta === 0) return;
		mutation.mutate({
			data: {
				warbandId: warband.id,
				experienceDelta,
			},
		});
	};

	const newExperience = Math.max(0, warband.experience + experienceDelta);

	return (
		<form onSubmit={handleSubmit} className="space-y-4">
			<div className="rounded-lg border bg-muted/50 p-4">
				<div className="flex items-center justify-between">
					<span className="text-sm text-muted-foreground">
						Current Experience
					</span>
					<span className="font-bold tabular-nums">{warband.experience}</span>
				</div>
				{experienceDelta !== 0 && (
					<div className="mt-2 flex items-center justify-between border-t pt-2">
						<span className="text-sm text-muted-foreground">
							After Adjustment
						</span>
						<span className="font-bold tabular-nums text-primary">
							{newExperience}
						</span>
					</div>
				)}
			</div>

			<div className="space-y-2">
				<Label htmlFor="experienceDelta">Experience to Add</Label>
				<Input
					id="experienceDelta"
					type="number"
					step="1"
					placeholder="0"
					value={experienceDelta === 0 ? "" : experienceDelta.toString()}
					onChange={(e) => {
						const value = e.target.value;
						setExperienceDelta(value === "" ? 0 : Number.parseInt(value, 10));
					}}
				/>
				<p className="text-sm text-muted-foreground">
					Enter a positive number to add experience, or negative to subtract.
					Rating will be recalculated automatically.
				</p>
			</div>

			<div className="flex justify-end gap-2">
				<Button
					type="submit"
					disabled={mutation.isPending || experienceDelta === 0}
				>
					{mutation.isPending ? "Updating..." : "Add Experience"}
				</Button>
			</div>

			{mutation.isError && (
				<div className="text-sm text-destructive">
					Error updating experience. Please try again.
				</div>
			)}
		</form>
	);
}
