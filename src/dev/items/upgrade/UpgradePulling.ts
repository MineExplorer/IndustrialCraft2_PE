/// <reference path="UpgradeTransporting.ts" />

class UpgradePulling extends UpgradeTransporting {
	type = "itemPulling";

	getTooltip(): string {
		return "tooltip.upgrade.pulling";
	}

	onTick(item: ItemInstance, machine: TileEntity): void {
		if (World.getThreadTime() % 20 == 0) {
			const sideConfig = item.data - 1;
			const singleSide = sideConfig >= 0;
			const machineStorage = StorageInterface.getInterface(machine);
			for (let side = 0; side < 6; side++) {
				if (singleSide && sideConfig != side) continue;
				const storage = StorageInterface.getNeighbourStorage(machine.blockSource, machine, side);
				if (storage)
					StorageInterface.extractItemsFromStorage(machineStorage, storage, side);
			}
		}
	}
}