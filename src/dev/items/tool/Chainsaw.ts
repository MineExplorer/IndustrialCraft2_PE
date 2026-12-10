/// <reference path="ElectricTool.ts" />

class ElectricChainsaw extends ElectricTool
implements IHandEquippedFuncs {
	damage: number = 4;
	extraDamage: number;

	constructor(stringID: string, name: string, toolData: {energyPerUse: number, level: number, efficiency: number, damage: number, blockMaterials?: string[]}, maxCharge: number, transferLimit: number, tier: number) {
		super(stringID, name, maxCharge, transferLimit, tier);
		toolData.blockMaterials = ["wood", "wool", "fibre", "plant"];
		this.setToolParams(toolData);
		this.extraDamage = toolData.damage;
		ICTool.setOnHandEquipped(this.id, this);
	}

	modifyEnchant(enchantData: ToolAPI.EnchantData, item: ItemInstance, coords?: Callback.ItemUseCoordinates, block?: Tile): void {
		if (block && ToolAPI.getBlockMaterialName(block.id) == "plant") {
			enchantData.silk = true;
		}
	}

	onDestroy(item: ItemInstance, coords: Callback.ItemUseCoordinates, block: Tile, player: number): boolean {
		if (Block.getDestroyTime(block.id) > 0) {
			if (ICTool.dischargeItem(item, this.getEnergyPerUse(item), player) && (block.id == 18 || block.id == 161)) {
				const region = WorldRegion.getForActor(player);
				region.destroyBlock(coords);
				region.dropAtBlock(coords.x, coords.y, coords.z, block.id, 1, block.data);
			}
		}
		return true;
	}

	onItemUse(coords: Callback.ItemUseCoordinates, item: ItemStack, block: Tile, player: number): void {
		if (block.id == VanillaTileID.pumpkin && coords.side > 1 &&
			ICTool.useElectricItem(item, this.getEnergyPerUse(item), player)) {
			this.shearPumpkin(coords, player);
		}
	}

	onAttack(item: ItemInstance, victim: number, attacker: number): boolean {
		if (ICTool.dischargeItem(item, this.getEnergyPerUse(item), attacker)) {
			this.toolMaterial.damage = this.extraDamage;
		}
		else {
			this.toolMaterial.damage = 0;
		}
		return true;
	}

	onHandEquippedLocal(item: ItemInstance) {
		if (this.canEmitSound(item)) {
			ICTool.startPlaySound("ChainsawIdle.ogg", true);
		} else {
			this.stopPlaySound();
		}
	}

	onHandUnequippedLocal() {
		this.stopPlaySound();
	}

	canEmitSound(item: ItemInstance): boolean {
		return ChargeItemRegistry.getEnergyStored(item) >= this.energyPerUse;
	}

	stopPlaySound() {
		if (ICTool.stopPlaySound("ChainsawIdle.ogg")) {
			ICTool.startPlaySound("ChainsawStop.ogg", false);
		}
	}

	private shearPumpkin(coords: Callback.ItemUseCoordinates, player: number): void {
		const region = WorldRegion.getForActor(player);
		// carved_pumpkin direction: 0 - south, 1 - west, 2 - north, 3 - east
		let direction = [2, 0, 1, 3][coords.side - 2];
		region.setBlock(coords, VanillaTileID.carved_pumpkin, direction);
		region.dropAtBlock(coords.relative.x, coords.relative.y, coords.relative.z, VanillaItemID.pumpkin_seeds, 1, 0);
		region.playSound(coords.x + .5, coords.y + .5, coords.z + .5, "pumpkin.carve", 1, 1);
	}

	shearSheep(item: ItemInstance, entity: number, player: number): boolean {
		if (!IC2Config.allowCommandExecution) return;

		const tag = Entity.getCompoundTag(entity);
		if (!tag || tag.getByte("Sheared") || tag.getByte("IsBaby")) {
			return false;
		}
		if (!ICTool.useElectricItem(item, this.getEnergyPerUse(item), player)) {
			return false;
		}
		const pos = Entity.getPosition(entity);
		// Entity.setCompoundTag crashes the game, so trigger the vanilla sheep event instead
		this.triggerEntityEvent("sheep", pos, "minecraft:on_sheared");

		const region = WorldRegion.getForActor(player);
		const color = tag.getByte("Color");
		const count = MathUtil.randomInt(1, 3);
		for (let i = 0; i < count; i++) {
			const drop = region.dropItem(pos.x, pos.y + 1, pos.z, VanillaTileID.wool, 1, color);
			Entity.setVelocity(drop, (Math.random() - Math.random()) * 0.1, Math.random() * 0.05, (Math.random() - Math.random()) * 0.1);
		}
		region.playSound(pos.x, pos.y, pos.z, "mob.sheep.shear", 1, 1);
		return true;
	}

	shearMooshroom(item: ItemInstance, entity: number, player: number): boolean {
		if (!IC2Config.allowCommandExecution) return;

		const tag = Entity.getCompoundTag(entity);
		if (!tag || tag.getByte("IsBaby")) {
			return false;
		}
		if (!ICTool.useElectricItem(item, this.getEnergyPerUse(item), player)) {
			return false;
		}
		const pos = Entity.getPosition(entity);
		// vanilla mooshroom event, transforms it into a cow
		this.triggerEntityEvent("mooshroom", pos, "become_cow");

		const region = WorldRegion.getForActor(player);
		// mooshroom variant: 0 - red, 1 - brown
		const mushroom = tag.getInt("Variant") == 1 ? VanillaBlockID.brown_mushroom : VanillaBlockID.red_mushroom;
		region.dropItem(pos.x, pos.y + 1, pos.z, mushroom, 5, 0);
		region.playSound(pos.x, pos.y, pos.z, "mob.sheep.shear", 1, 1);
		return true;
	}

	shearSnowGolem(item: ItemInstance, entity: number, player: number): boolean {
		if (!IC2Config.allowCommandExecution) return;

		const tag = Entity.getCompoundTag(entity);
		if (!tag || tag.getByte("Sheared")) {
			return false;
		}
		if (!ICTool.useElectricItem(item, this.getEnergyPerUse(item), player)) {
			return false;
		}
		const pos = Entity.getPosition(entity);
		this.triggerEntityEvent("snow_golem", pos, "minecraft:on_sheared");

		const region = WorldRegion.getForActor(player);
		region.dropItem(pos.x, pos.y + 1.5, pos.z, VanillaBlockID.carved_pumpkin, 1, 0);
		region.playSound(pos.x, pos.y, pos.z, "mob.sheep.shear", 1, 1);
		return true;
	}

	private triggerEntityEvent(type: string, pos: Vector, event: string): void {
		Commands.exec(`event entity @e[type=${type},x=${pos.x},y=${pos.y},z=${pos.z},r=0.5,c=1] ${event}`);
	}
}

Callback.addCallback("EntityInteract", function(entity: number, player: number) {
	if (!IC2Config.allowCommandExecution) return;

	const type = Entity.getType(entity);
	if (type != EEntityType.SHEEP && type != EEntityType.MUSHROOM_COW && type != EEntityType.SNOW_GOLEM) return;
	const item = Entity.getCarriedItem(player);
	const tool = ItemRegistry.getInstanceOf(item.id);
	if (tool instanceof ElectricChainsaw) {
		switch (type) {
			case EEntityType.SHEEP:
				tool.shearSheep(item, entity, player);
				break;
			case EEntityType.MUSHROOM_COW:
				tool.shearMooshroom(item, entity, player);
				break;
			case EEntityType.SNOW_GOLEM:
				tool.shearSnowGolem(item, entity, player);
				break;
		}
	}
});
