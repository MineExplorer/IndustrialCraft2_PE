/// <reference path="./ItemBattery.ts" />

class ItemBatteryCharging extends ItemBattery {
	readMode(extra: ItemExtraData): number {
		if (!extra) return 0;
		return extra.getInt("mode", 0);
	}

	onNoTargetUse(item: ItemStack, player: number) {
		const extra = item.extra || new ItemExtraData();
		const mode = (extra.getInt("mode", 0) + 1) % 3;
		extra.putInt("mode", mode);
		Entity.setCarriedItem(player, item.id, 1, item.data, extra);

		const client = Network.getClientForPlayer(player);
		switch (mode) {
			case 0:
				BlockEngine.sendMessage(client, "Mode: %s", "charging.enabled");
			break;
			case 1:
				BlockEngine.sendMessage(client, "Mode: %s", "charging.not_in_hand");
			break;
			case 2:
				BlockEngine.sendMessage(client, "Mode: %s", "charging.disabled");
			break;
		}
	}

	getModeTooltip(mode: number): string {
		switch (mode) {
			case 0:
				return Translation.translate("Mode: %s").replace("%s", Translation.translate("charging.enabled"));
			case 1:
				return Translation.translate("Mode: %s").replace("%s", Translation.translate("charging.not_in_hand"));
			case 2:
				return Translation.translate("Mode: %s").replace("%s", Translation.translate("charging.disabled"));
		}
	}

	onNameOverride(item: ItemInstance, name: string): string {
		const mode = this.readMode(item.extra);
		return super.onNameOverride(item, name) + '\n' + this.getModeTooltip(mode);
	}

	chargeItems(player: PlayerEntity, index: number, item: ItemInstance): void {
		const mode = this.readMode(item.extra);
		let energyStored = ChargeItemRegistry.getEnergyStored(item);
		if (mode == 2 || energyStored <= 0) return;
		for (let i = 0; i < 9; i++) {
			if (mode == 1 && player.getSelectedSlot() == i) continue;
			const stack = player.getInventorySlot(i);
			if (!ChargeItemRegistry.isValidStorage(stack.id, "Eu", 5)) {
				const energyAmount = Math.min(energyStored, this.transferLimit * 20);
				const energyAdd = ChargeItemRegistry.addEnergyTo(stack, "Eu", energyAmount, this.tier, true);
				if (energyAdd > 0) {
					energyStored -= energyAdd;
					player.setInventorySlot(i, stack);
				}
			}
		}
		ChargeItemRegistry.setEnergyStored(item, energyStored);
		player.setInventorySlot(index, item);
	}

	static checkCharging(playerUid: number): void {
		const player = new PlayerEntity(playerUid);
		for (let i = 0; i < 36; i++) {
			const slot = player.getInventorySlot(i);
			const itemInstance = slot.getItemInstance();
			if (itemInstance instanceof ItemBatteryCharging) {
				itemInstance.chargeItems(player, i, slot);
			}
		}
	}
}

Callback.addCallback("ServerPlayerTick", function(playerUid: number, isPlayerDead?: boolean) {
	if (World.getThreadTime() % 20 == 0 && !isPlayerDead) {
		ItemBatteryCharging.checkCharging(playerUid);
	}
});
