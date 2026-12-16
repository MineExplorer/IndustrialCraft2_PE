/// <reference path="../ItemElectric.ts" />

class ItemBattery extends ItemElectric {
	canProvideEnergy: boolean = true;
	readonly noTargetTransferLimitMultiplier: number = 10;

	constructor(stringID: string, name: string, maxCharge: number, transferLimit: number, tier: number) {
		super(stringID, name, maxCharge, transferLimit, tier, false);
		ChargeItemRegistry.addToCreative(this.id, 0);
		ChargeItemRegistry.addToCreative(this.id, maxCharge);
	}

	onIconOverride(item: ItemInstance): Item.TextureData {
		const data = MathUtil.setInRange(item.data, 1, 27);
		return {name: this.icon.name, meta: Math.round((27 - data) / 26 * 4)};
	}

	onNoTargetUse(item: ItemStack, playerUid: number): void {
		const player = new PlayerEntity(playerUid);
		const selectedSlot = player.getSelectedSlot();
		let energyStored = ChargeItemRegistry.getEnergyStored(item);
		let transferred = false;

		for (let slot = 0; slot < 9 && energyStored > 0; slot++) {
			if (slot == selectedSlot) continue;

			const target = player.getInventorySlot(slot);
			if (ChargeItemRegistry.isValidStorage(target.id, "Eu", Number.MAX_SAFE_INTEGER)) {
				continue;
			}

			const available = Math.min(energyStored, this.transferLimit * this.noTargetTransferLimitMultiplier);
			const energyAdded = ChargeItemRegistry.addEnergyTo(target, "Eu", available, this.tier, true);
			if (energyAdded > 0) {
				energyStored -= energyAdded;
				transferred = true;
				player.setInventorySlot(slot, target);
			}
		}

		if (transferred) {
			ChargeItemRegistry.setEnergyStored(item, energyStored);
			player.setCarriedItem(item);
		}
	}
}