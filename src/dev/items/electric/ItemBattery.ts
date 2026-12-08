/// <reference path="../ItemElectric.ts" />

class ItemBattery extends ItemElectric {
	canProvideEnergy: boolean = true;

	constructor(stringID: string, name: string, maxCharge: number, transferLimit: number, tier: number) {
		super(stringID, name, maxCharge, transferLimit, tier, false);
		ChargeItemRegistry.addToCreative(this.id, 0);
		ChargeItemRegistry.addToCreative(this.id, maxCharge);
	}

	onIconOverride(item: ItemInstance): Item.TextureData {
		const data = MathUtil.setInRange(item.data, 1, 27);
		return {name: this.icon.name, meta: Math.round((27 - data) / 26 * 4)};
	}
}