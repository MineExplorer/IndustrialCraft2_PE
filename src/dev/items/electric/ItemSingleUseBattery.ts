class ItemSingleUseBattery extends ItemCommon
implements ItemBehavior {
	readonly capacity = 1200;

	constructor() {
		super("singleUseBattery", "single_use_battery", "ic2_single_use_battery");
		this.setCategory(ItemCategory.EQUIPMENT);
        ItemName.addTooltip(this.id, `${this.capacity} EU`);
	}

	onNoTargetUse(item: ItemStack, playerUid: number): void {
		let remaining = this.capacity;
		const player = new PlayerEntity(playerUid);
		const selectedSlot = player.getSelectedSlot();

		for (let slot = 0; slot < 9 && remaining > 0; slot++) {
			if (slot == selectedSlot) continue;

			const target = player.getInventorySlot(slot);
			const energyAdded = ChargeItemRegistry.addEnergyTo(target, "Eu", remaining, 1, true);
			if (energyAdded > 0) {
				remaining -= energyAdded;
				player.setInventorySlot(slot, target);
			}
		}

		if (remaining < this.capacity && Game.isItemSpendingAllowed(playerUid)) {
			player.setCarriedItem(item.id, item.count - 1, item.data, item.extra);
		}
	}
}