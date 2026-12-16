/// <reference path="UpgradeTransporting.ts" />

class UpgradeFluidPulling extends UpgradeTransporting {
	type = "fluidPulling";

	getTooltip(): string {
		return "tooltip.upgrade.pulling";
	}

	onTick(item: ItemInstance, machine: TileEntity): void {
		const machineStorage = StorageInterface.getTileEntityInterface(machine);
		const sideConfig = item.data - 1;
		const singleSide = sideConfig >= 0;
		for (let side = 0; side < 6; side++) {
			if (singleSide && sideConfig != side) continue;
			const liquid = machineStorage.getInputTank(side, machine)?.getLiquidStored();
			const storage = StorageInterface.getNeighbourLiquidStorage(machine.blockSource, machine, side);
			if (storage) {
				StorageInterface.extractLiquid(liquid, 0.25, machineStorage, storage, side);
			}
		}
	}
}