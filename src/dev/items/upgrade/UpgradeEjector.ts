/// <reference path="UpgradeTransporting.ts" />

class UpgradeEjector extends UpgradeTransporting {
	type = "itemEjector";

	getTooltip(): string {
		return "tooltip.upgrade.ejector";
	}

	onTick(item: ItemInstance, machine: TileEntity): void {
		const machineStorage = StorageInterface.getInterface(machine);
		const sideConfig = item.data - 1;
		const singleSide = sideConfig >= 0;
		for (let side = 0; side < 6; side++) {
			if (singleSide && sideConfig != side) continue;
			const storage = StorageInterface.getNeighbourStorage(machine.blockSource, machine, side);
			if (storage)
				StorageInterface.extractItemsFromStorage(storage, machineStorage, side);
		}
	}
}