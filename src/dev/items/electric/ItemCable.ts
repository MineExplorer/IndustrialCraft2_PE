class ItemCable extends ItemCommon
implements ItemBehavior {
	maxVoltage: number;

	constructor(stringID: string, name: string, texture: string | Item.TextureData, maxVoltage: number) {
		super(stringID, name, texture);
		this.maxVoltage = maxVoltage;
	}

	onNameOverride(item: ItemInstance, name: string): string {
		name += "\n§7" + ItemName.getTranslatedTextWithParams("tooltip.max_voltage", this.maxVoltage);
		return name;
	}

	onItemUse(coords: Callback.ItemUseCoordinates, item: ItemStack, block: Tile, player: number): void {
		const region = BlockSource.getDefaultForActor(player);
		let place: Vector = coords;
		if (!World.canTileBeReplaced(block.id, block.data)) {
			place = coords.relative;
			block = region.getBlock(place.x, place.y, place.z);
			if (!World.canTileBeReplaced(block.id, block.data)) return;
		}
		region.setBlock(place.x, place.y, place.z, Block.getNumericId(this.stringID), 0);
		if (Game.isItemSpendingAllowed(player)) {
			Entity.setCarriedItem(player, item.id, item.count - 1, item.data);
		}
		EnergyGridBuilder.onWirePlaced(region, place.x, place.y, place.z);
	}

	static createItem(stringID: string, name: string, texture: string | Item.TextureData, maxVoltage: number) {
		return ItemRegistry.registerItem(new this(stringID, name, texture, maxVoltage));
	}
}
