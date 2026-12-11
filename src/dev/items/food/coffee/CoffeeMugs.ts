ItemRegistry.createItem("mugColdCoffee", {type: "food", name: "mug_cold_coffee", icon: "mug_cold_coffee", stack: 1});
ItemRegistry.createItem("mugDarkCoffee", {type: "food", name: "mug_dark_coffee", icon: "mug_dark_coffee", stack: 1});
ItemRegistry.createItem("mugCoffee", {type: "food", name: "mug_coffee", icon: "mug_coffee", stack: 1});

Item.addCreativeGroup("mug_coffee", Translation.translate("Coffee"), [
	ItemID.mugEmpty,
	ItemID.mugColdCoffee,
	ItemID.mugDarkCoffee,
	ItemID.mugCoffee
]);

Callback.addCallback("PreLoaded", function() {
	Recipes.addShaped({id: ItemID.mugColdCoffee, count: 1, data: 0}, [
		"x",
		"y",
		"z",
	], ['x', ItemID.coffeePowder, 0, 'y', VanillaItemID.water_bucket, -1, 'z', ItemID.mugEmpty, 0], IC2Coffee.craftFunction);

	Recipes.addShaped({id: ItemID.mugCoffee, count: 1, data: 0}, [
		"x",
		"y",
		"z",
	], ['x', VanillaItemID.sugar, -1, 'y', VanillaItemID.milk_bucket, -1, 'z', ItemID.mugDarkCoffee, 0], IC2Coffee.craftFunction);

	Recipes.addFurnace(ItemID.mugColdCoffee, ItemID.mugDarkCoffee, 0);
});