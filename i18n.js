/* Petly translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PetlyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Petly: pet care keeper', tagline: 'Pet care, on time',
      metaDescription: 'Keep track of your pets: vaccines, flea and worm treatments, grooming, meals, food stock, medicine courses, weight and costs, plus a sheet for whoever looks after them. Private and offline.',
      skipLink: 'Skip to content', sections: 'Sections', language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      tabToday: 'Today', tabPets: 'Pets', tabCosts: 'Costs', tabSitter: 'Sitter sheet', dueBadge: 'Things due today',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saved: 'Saved', saveFailed: 'Could not save on this device',
      add: 'Add', edit: 'Edit', delete: 'Delete', deleted: 'Deleted', more: 'More', optional: 'optional', done: 'Done', somethingWrong: 'That did not work. Nothing was changed.',
      copied: 'Copied', copyFailed: 'Could not copy', share: 'Share', copy: 'Copy', print: 'Print',

      welcomeTitle: 'Every pet, looked after on time',
      welcomeHint: 'Petly remembers the vaccines, flea drops, worming, nail trims and litter changes, counts down the food bag, and keeps the medicine course on track, so nothing is forgotten.',
      pitch1: 'A care plan for cats, dogs, rabbits, birds, small pets, fish and turtles, ready in one tap',
      pitch2: 'Today\'s meals with who fed them, and a reminder before the food runs out',
      pitch3: 'Medicine courses dose by dose, weight charts and a full history',
      pitch4: 'What your pets cost each month, and a sheet for the sitter when you travel',
      addFirstPet: 'Add your first pet', trySample: 'Try with examples', sampleLoaded: 'Examples added',
      privacyNote: 'Everything stays on this device. No account, no tracking.',

      helloMorning: 'Good morning', helloAfternoon: 'Good afternoon', helloEvening: 'Good evening', helloNight: 'Good night',
      openToday: { one: '1 thing to do today', other: '{n} things to do today' }, allDoneToday: 'Nothing left for today',
      showPets: 'Show pets', allPets: 'All', mealsToday: 'Meals today', fedOf: '{a} of {b} fed', meal: 'Meal',
      markFed: 'Mark fed', markNotFed: 'Mark not fed', fedAt: 'fed at {time}', lateMeal: 'late', fedToast: '{name}\'s {time} meal ticked', unfedToast: 'Meal unticked',
      groupOverdue: 'Overdue', groupToday: 'Today', groupSoon: 'This week', groupLater: 'Coming up', showAllN: { one: 'Show all', other: 'Show all {n}' },
      nothingDue: 'All caught up. Nothing is due this week.', noMealsHint: 'Add meal times in a pet\'s Food tab to tick them off here each day.',
      neverLogged: 'not logged yet', daysLate: { one: '1 day late', other: '{n} days late' }, dueToday: 'due today', tomorrow: 'tomorrow', inDays: { one: 'in 1 day', other: 'in {n} days' },
      moreFor: 'More for {what}', given: 'Given', skipDose: 'Skip', doseLate: 'late', doseOf: 'dose {a} of {b}',
      buyFood: 'Buy {food}', foodOut: 'probably run out', foodLeftDays: { zero: 'less than a day left', one: '1 day left', other: '{n} days left' }, runsOut: 'runs out {date}', bought: 'Bought',
      birthdayToday: 'It\'s {name}\'s birthday today: {n} years old!', birthdaySoon: '{name} turns {n} on {date}', birthdayTodayShort: 'Birthday today', birthdayIn: 'turns {n} on {date}',

      yourPets: 'Your pets', petsN: { one: '1 pet', other: '{n} pets' }, addPet: 'Add pet', noPets: 'No pets yet.', nothingPlanned: 'Nothing planned',
      archivedN: { one: 'Archived (1)', other: 'Archived ({n})' }, archived: 'archived', archive: 'Archive', bringBack: 'Bring back',
      humanYears: { one: '≈ {n} in human years', other: '≈ {n} in human years' },
      stage_young_cat: 'Kitten', stage_young_dog: 'Puppy', stage_young_other: 'Young', stage_adult: 'Adult', stage_senior: 'Senior',
      yearsN: { one: '1 year', other: '{n} years' }, monthsN: { one: '1 month', other: '{n} months' }, weeksN: { one: '1 week', other: '{n} weeks' }, yearsMonths: '{y} {m}',
      petGone: 'This pet is not here any more.', editPet: 'Edit pet', chipShort: 'Microchip {chip}', spayed: 'spayed', neutered: 'neutered',
      tabCare: 'Care', tabFood: 'Food', tabMeds: 'Medicine', tabWeight: 'Weight', tabHistory: 'History',

      species: 'Kind of pet', species_cat: 'Cat', species_dog: 'Dog', species_rabbit: 'Rabbit', species_bird: 'Bird', species_small: 'Small pet', species_fish: 'Fish', species_turtle: 'Turtle', species_other: 'Other',
      sex: 'Sex', sex_: 'Not set', sex_f: 'Female', sex_m: 'Male',
      petName: 'Name', breed: 'Breed', birthDate: 'Birthday', birthGuess: 'The birthday is a guess', neuteredQ: 'Spayed or neutered',
      colour: 'Colour', colourN: 'Colour {n}', chip: 'Microchip number', petNotes: 'Notes', petNotesPh: 'Habits, fears, allergies, where the lead is…',
      addPhoto: 'Add photo', changePhoto: 'Change photo', removePhoto: 'Remove photo', photoFailed: 'That photo could not be read',
      startPlan: 'Start with a suggested care plan', startPlanHint: 'Vaccines, parasite treatment, grooming and cleaning to suit the kind of pet. You can change every item.',
      petAdded: '{name} added', petArchived: '{name} archived', petBack: '{name} is back', petDeleted: '{name} deleted',
      deletePetQ: 'Delete {name}?', deletePetHint: 'This removes the pet with its care plan, meals, medicine and history. Archive instead to keep the history.',

      carePlan: 'Care plan', addCare: 'Add care', addCareFor: 'Add care for {name}', addSuggestedN: { one: 'Add suggested (1)', other: 'Add suggested ({n})' },
      setLastHint: { one: '1 item has no date yet. Tap Edit and set when it was last done so the next date is right.', other: '{n} items have no date yet. Tap Edit and set when each was last done so the next dates are right.' },
      noCare: 'No care items yet.', lastDone: 'last {date}', paused: 'paused', editWhat: 'Edit {what}', deleteWhat: 'Delete {what}',
      vetFirst: 'Suggested intervals are starting points. Your vet\'s advice comes first.',
      careKind: 'What', careName: 'Name', careNamePh: 'Ear cleaning, eye drops…', repeatEvery: 'Repeat every', unitName_day: 'days', unitName_week: 'weeks', unitName_month: 'months', unitName_year: 'years',
      every_day: { one: 'every day', other: 'every {n} days' }, every_week: { one: 'every week', other: 'every {n} weeks' }, every_month: { one: 'every month', other: 'every {n} months' }, every_year: { one: 'every year', other: 'every {n} years' },
      lastDoneQ: 'Last done', nextDueQ: 'Next due (to move it)', nextDueHint: 'Leave "Next due" empty to work it out from the last time.', activeQ: 'Keep reminding me',
      careAdded: '{what} added', careAddedN: { one: '1 item added', other: '{n} items added' }, careDeleted: '{what} deleted',
      suggestedFor: 'Suggested care for {name}', suggestedHint: 'Pick what to add. If you know when it was last done, set the date.',
      careDoneToast: '{what} done for {name}. Next: {date}', costQ: 'Cost ({cur})', note: 'Note', doneNotePh: 'Brand, batch, clinic…', whoDid: 'Who did it', nobodySaid: 'Not set',
      snooze1: 'Remind me tomorrow', snooze3: 'Remind me in 3 days', snooze7: 'Remind me next week', snoozed: '{what} moved to {date}',
      skipOnce: 'Skip this time (next {date})', skippedTo: '{what} skipped, next {date}', openPet: 'Open {name}',
      kind_vaccine: 'Vaccine booster', kind_rabies: 'Rabies vaccine', kind_deworm: 'Worming', kind_flea: 'Flea and tick treatment', kind_nails: 'Nail trim', kind_brush: 'Brushing',
      kind_bath: 'Bath', kind_teeth: 'Teeth cleaning', kind_checkup: 'Vet check-up', kind_litter: 'Full litter change', kind_cage: 'Cage clean', kind_deepclean: 'Deep clean of the home',
      kind_water: 'Water change', kind_watertest: 'Water test', kind_filter: 'Filter rinse', kind_lamp: 'New UV lamp', kind_custom: 'Other care',

      mealPlan: 'Meal times', addMeal: 'Add meal', addMealFor: 'Add a meal for {name}', editMeal: 'Edit meal', noMeals: 'No meal times yet.',
      time: 'Time', food: 'Food', noFoodPicked: 'No food picked', amount: 'Amount', mealNotePh: 'Wet food, warm water…', addFoodFirst: 'Add a food below to count the stock down with each meal.',
      mealAdded: '{time} meal added', mealDeleted: 'Meal deleted',
      foodStock: 'Food stock', addFood: 'Add food', editFood: 'Edit food', noFoodLinked: 'No food is linked to these meals yet.', otherFoods: 'Other foods:',
      foodName: 'Name', foodNamePh: 'Kibble, wet food, hay…', measuredIn: 'Counted in', unitGrams: 'grams', unitPieces: 'pieces', packSize: 'Pack size', packPrice: 'Pack price ({cur})',
      leftNow: 'Left now', dailyUseQ: 'Used per day', dailyUsePh: 'from the meals', foodHint: 'Petly takes what the meals use each day off what is left, so it knows when the pack runs out.',
      linkMeals: 'Use it for {name}\'s meals', foodAdded: '{food} added', foodDeleted: '{food} deleted', foodNoUse: 'Link it to a meal or set the daily use to see when it runs out',
      perDay: '{amount} a day', sharedBy: 'for {names}', buyBy: 'Buy by {date}', boughtPack: 'Bought a pack', countLeft: 'Count what\'s left',
      boughtWhat: 'Bought {food}', refillHint: 'One pack is {size}. It goes on top of what is left now.', howManyPacks: 'How many packs', addToCosts: 'Add {price} a pack to the costs', refilled: '{food} topped up',
      err_noPack: 'Set the pack size first (Edit the food).', countWhat: 'How much {food} is left?', countHint: 'Petly thinks about {left} is left. Correct it if not.',
      piecesN: { one: '1 piece', other: '{n} pieces' }, unit_g: 'g', unit_kgFood: 'kg', unit_kg: 'kg', unit_lb: 'lb',

      medsRunning: 'Medicine courses', addMed: 'Add course', addMedFor: 'Add a medicine course for {name}', noMeds: 'No medicine running.',
      medsVet: 'Follow your vet\'s instructions for the dose and how long to give it.', medsFinishedN: { one: 'Finished course (1)', other: 'Finished courses ({n})' },
      everyHours: { one: 'every hour', other: 'every {n} hours' }, onceADay: 'once a day', everyOtherDay: 'every other day', onceAWeek: 'once a week',
      forDays: { one: 'for 1 day', other: 'for {n} days' }, dosesGiven: '{a} of {b} given', doseList: 'Doses', skipped: 'skipped', givenAt: 'given at {time}', nextDose: 'next', notYet: 'to come', tapToUndo: 'tap to undo',
      nextDoseAt: 'Next dose {when}', courseDone: 'Finished {date}', medName: 'Medicine', medNamePh: 'Antibiotic, ear drops…', dose: 'Dose', dosePh: '1 tablet, 2 drops…',
      howOften: 'How often', forHowLong: 'For how many days', firstDose: 'First dose', medNotePh: 'With food, in the left ear…',
      medSummary: { one: '1 dose, on {end}', other: '{n} doses, the last on {end}' }, medAdded: '{what} added', medDeleted: '{what} deleted',
      doseGiven: '{what} given to {name}', doseSkipped: '{what} dose skipped', doseUndone: 'Dose unticked',

      weightTitle: 'Weight', newWeight: 'Weight ({unit})', date: 'Date', latestOn: 'on {date}', changeSince: 'since {date} ({pct}%)',
      weighingsN: { one: 'weighing', other: 'weighings' }, noWeights: 'No weights yet. Weigh your pet once a month to spot changes early.',
      bigChange: 'That is a change of 10% or more in a short time. It may be worth asking your vet.', weightChart: 'Weight over time', weightSaved: '{name}: {w} saved',

      hist_all: 'All', hist_care: 'Care', hist_vet: 'Vet visits', hist_weight: 'Weight', hist_dose: 'Medicine', hist_note: 'Notes', hist_symptom: 'Symptoms', hist_costs: 'With a cost',
      noHistory: 'Nothing logged yet.', olderInCsv: 'Older entries are in the CSV export (Settings).', byName: 'by {name}',
      type_care: 'Care', type_vet: 'Vet visit', type_weight: 'Weight', type_note: 'Note', type_expense: 'Expense', type_symptom: 'Symptom', type_dose: 'Medicine dose', type_food: 'Food',
      logSomething: 'Log', whatToLog: 'What to log', pet: 'Pet', category: 'Category', details: 'Details', logged: '{what} saved for {name}',
      logPh_weight: 'After breakfast, on the bathroom scale…', logPh_vet: 'Reason, what the vet said, next steps…', logPh_expense: 'Toy, carrier, insurance…', logPh_note: 'Anything worth remembering', logPh_symptom: 'What you saw, when, how often…',
      cat_food: 'Food', cat_vet: 'Vet', cat_meds: 'Medicine and treatments', cat_grooming: 'Grooming', cat_supplies: 'Supplies', cat_other: 'Other',

      costsTitle: 'Costs', costsHint: 'What your pets cost, from food bought, care done and expenses.', addExpense: 'Add expense',
      thisMonth: 'This month', thisYear: 'In {y}', perMonthAvg: 'Per month, on average', last12: 'The last 12 months', byCategory: 'By category in {y}', byPet: 'By pet in {y}',
      recentCosts: 'Latest', noCosts: 'No costs yet. Add a price when you log a vet visit, a care item or a bag of food.', exportCsv: 'Export CSV',

      sitterTitle: 'Sitter sheet', sitterHint: 'Going away? Pick the dates and Petly writes what the person looking after your pets needs to know.',
      awayFrom: 'From', awayTo: 'To', sitterExtra: 'Extra notes for the sitter', sitterExtraPh: 'Spare key with the neighbour, litter is under the sink…',
      sheetTitle: 'Pet care, {from} to {to}', pickPets: 'Pick at least one pet.', sheetMeals: 'Meals, every day', sheetMeds: 'Medicine', sheetCare: 'Care due', alreadyDue: 'already due',
      sheetFoodShort: '{food} may run out around {date}. Please buy more.', sheetNotes: 'Notes', sheetVet: 'Vet', sheetExtra: 'Also', sheetFooter: 'Made with Petly',

      theme: 'Theme', theme_system: 'Same as the device', theme_light: 'Light', theme_dark: 'Dark', currency: 'Currency', weightUnit: 'Weight unit',
      leadDays: 'Days ahead to buy food', household: 'People who help', householdPh: 'Sara, Adam', householdHint: 'Separate names with commas. You can then say who fed, gave a dose or did a care item.',
      vetContact: 'Vet', vetName: 'Clinic or vet', vetPhone: 'Phone', vetAddress: 'Address',
      yourData: 'Your data', backup: 'Save a backup', restore: 'Restore a backup', exportIcs: 'Add care dates to a calendar', eraseAll: 'Erase everything',
      eraseQ: 'Erase everything?', eraseHint: 'Every pet, care item, meal, medicine and log entry on this device will be deleted. Save a backup first if you may want them back.', erased: 'Everything erased',
      restoreBad: 'That file is not a Petly backup', restored: { one: '1 pet restored', other: '{n} pets restored' },
      shortcuts: 'Keyboard', shortcutsList: 'T today · P pets · C costs · S sitter sheet · N add pet · L log · Z undo · Esc close',
      csvDate: 'Date', csvPet: 'Pet', csvType: 'Type', csvWhat: 'What', csvWeight: 'Weight (kg)', csvCost: 'Cost', csvCategory: 'Category', csvBy: 'By', csvNote: 'Note',

      err_name: 'Please give it a name.', err_pet: 'Pick a pet.', err_date: 'Please pick a date.', err_weight: 'Type a weight above zero.', err_cost: 'Type a cost, like 1500 or 12.50.',
      err_time: 'Please pick a time.', err_amount: 'Type a number, like 30 or 1.5.', err_every: 'Type a whole number from 1 to 999.', err_days: 'Type a number of days from 1 to 365.',
      err_start: 'Please pick the first dose date and time.', err_future: 'That date is in the future.', err_text: 'Write a few words.', err_pickOne: 'Pick at least one.',
      err_lead: 'Type a number of days from 0 to 30.', err_care: 'That care item is gone.', err_food: 'That food is gone.'
    },

    fr: {
      pageTitle: 'Petly : le carnet de soins de vos animaux', tagline: 'Les soins, à l\'heure',
      metaDescription: 'Suivez vos animaux : vaccins, antiparasitaires, toilettage, repas, stock de nourriture, traitements, poids et dépenses, et une fiche pour la personne qui les garde. Privé et hors ligne.',
      skipLink: 'Aller au contenu', sections: 'Rubriques', language: 'Langue', toggleTheme: 'Passer en clair ou en sombre', settings: 'Réglages',
      tabToday: 'Aujourd\'hui', tabPets: 'Animaux', tabCosts: 'Dépenses', tabSitter: 'Fiche de garde', dueBadge: 'À faire aujourd\'hui',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saved: 'Enregistré', saveFailed: 'Impossible d\'enregistrer sur cet appareil',
      add: 'Ajouter', edit: 'Modifier', delete: 'Supprimer', deleted: 'Supprimé', more: 'Plus', optional: 'facultatif', done: 'Fait', somethingWrong: 'Cela n\'a pas marché. Rien n\'a été modifié.',
      copied: 'Copié', copyFailed: 'Impossible de copier', share: 'Partager', copy: 'Copier', print: 'Imprimer',

      welcomeTitle: 'Chaque animal, soigné à temps',
      welcomeHint: 'Petly se souvient des vaccins, des pipettes, des vermifuges, des griffes et de la litière, compte ce qui reste dans le sac de croquettes et suit le traitement dose par dose. Plus rien ne s\'oublie.',
      pitch1: 'Un plan de soins pour chats, chiens, lapins, oiseaux, rongeurs, poissons et tortues, prêt en un geste',
      pitch2: 'Les repas du jour avec qui les a donnés, et un rappel avant la fin du sac',
      pitch3: 'Les traitements dose par dose, la courbe de poids et tout l\'historique',
      pitch4: 'Ce que coûtent vos animaux chaque mois, et une fiche pour la personne qui les garde',
      addFirstPet: 'Ajouter votre premier animal', trySample: 'Essayer avec des exemples', sampleLoaded: 'Exemples ajoutés',
      privacyNote: 'Tout reste sur cet appareil. Pas de compte, pas de pistage.',

      helloMorning: 'Bonjour', helloAfternoon: 'Bon après-midi', helloEvening: 'Bonsoir', helloNight: 'Bonne nuit',
      openToday: { one: '1 chose à faire aujourd\'hui', other: '{n} choses à faire aujourd\'hui' }, allDoneToday: 'Plus rien pour aujourd\'hui',
      showPets: 'Animaux affichés', allPets: 'Tous', mealsToday: 'Repas du jour', fedOf: '{a} sur {b} donnés', meal: 'Repas',
      markFed: 'Marquer comme donné', markNotFed: 'Marquer comme non donné', fedAt: 'donné à {time}', lateMeal: 'en retard', fedToast: 'Repas de {time} de {name} coché', unfedToast: 'Repas décoché',
      groupOverdue: 'En retard', groupToday: 'Aujourd\'hui', groupSoon: 'Cette semaine', groupLater: 'À venir', showAllN: { one: 'Tout afficher', other: 'Afficher les {n}' },
      nothingDue: 'Tout est à jour. Rien à faire cette semaine.', noMealsHint: 'Ajoutez les heures de repas dans l\'onglet Nourriture d\'un animal pour les cocher ici chaque jour.',
      neverLogged: 'pas encore noté', daysLate: { one: '1 jour de retard', other: '{n} jours de retard' }, dueToday: 'aujourd\'hui', tomorrow: 'demain', inDays: { one: 'dans 1 jour', other: 'dans {n} jours' },
      moreFor: 'Plus pour {what}', given: 'Donné', skipDose: 'Sauter', doseLate: 'en retard', doseOf: 'dose {a} sur {b}',
      buyFood: 'Acheter {food}', foodOut: 'sans doute épuisé', foodLeftDays: { zero: 'moins d\'un jour', one: '1 jour restant', other: '{n} jours restants' }, runsOut: 'fini le {date}', bought: 'Acheté',
      birthdayToday: 'C\'est l\'anniversaire de {name} : {n} ans !', birthdaySoon: '{name} aura {n} ans le {date}', birthdayTodayShort: 'Anniversaire aujourd\'hui', birthdayIn: '{n} ans le {date}',

      yourPets: 'Vos animaux', petsN: { one: '1 animal', other: '{n} animaux' }, addPet: 'Ajouter un animal', noPets: 'Pas encore d\'animal.', nothingPlanned: 'Rien de prévu',
      archivedN: { one: 'Archivé (1)', other: 'Archivés ({n})' }, archived: 'archivé', archive: 'Archiver', bringBack: 'Restaurer',
      humanYears: { one: '≈ {n} an en âge humain', other: '≈ {n} ans en âge humain' },
      stage_young_cat: 'Chaton', stage_young_dog: 'Chiot', stage_young_other: 'Jeune', stage_adult: 'Adulte', stage_senior: 'Senior',
      yearsN: { one: '{n} an', other: '{n} ans' }, monthsN: { one: '{n} mois', other: '{n} mois' }, weeksN: { one: '{n} semaine', other: '{n} semaines' }, yearsMonths: '{y} et {m}',
      petGone: 'Cet animal n\'est plus là.', editPet: 'Modifier l\'animal', chipShort: 'Puce {chip}', spayed: 'stérilisée', neutered: 'castré',
      tabCare: 'Soins', tabFood: 'Nourriture', tabMeds: 'Traitements', tabWeight: 'Poids', tabHistory: 'Historique',

      species: 'Espèce', species_cat: 'Chat', species_dog: 'Chien', species_rabbit: 'Lapin', species_bird: 'Oiseau', species_small: 'Rongeur', species_fish: 'Poisson', species_turtle: 'Tortue', species_other: 'Autre',
      sex: 'Sexe', sex_: 'Non précisé', sex_f: 'Femelle', sex_m: 'Mâle',
      petName: 'Nom', breed: 'Race', birthDate: 'Date de naissance', birthGuess: 'La date de naissance est approximative', neuteredQ: 'Stérilisé ou castré',
      colour: 'Couleur', colourN: 'Couleur {n}', chip: 'Numéro de puce', petNotes: 'Notes', petNotesPh: 'Habitudes, peurs, allergies, où est la laisse…',
      addPhoto: 'Ajouter une photo', changePhoto: 'Changer la photo', removePhoto: 'Retirer la photo', photoFailed: 'Impossible de lire cette photo',
      startPlan: 'Commencer avec un plan de soins proposé', startPlanHint: 'Vaccins, antiparasitaires, toilettage et nettoyage selon l\'espèce. Chaque élément se modifie.',
      petAdded: '{name} ajouté', petArchived: '{name} archivé', petBack: '{name} est de retour', petDeleted: '{name} supprimé',
      deletePetQ: 'Supprimer {name} ?', deletePetHint: 'L\'animal sera supprimé avec son plan de soins, ses repas, ses traitements et son historique. Archivez-le plutôt pour garder l\'historique.',

      carePlan: 'Plan de soins', addCare: 'Ajouter un soin', addCareFor: 'Ajouter un soin pour {name}', addSuggestedN: { one: 'Ajouter les proposés (1)', other: 'Ajouter les proposés ({n})' },
      setLastHint: { one: '1 soin n\'a pas encore de date. Touchez Modifier et indiquez quand il a été fait pour que la prochaine date soit juste.', other: '{n} soins n\'ont pas encore de date. Touchez Modifier et indiquez quand chacun a été fait pour que les prochaines dates soient justes.' },
      noCare: 'Pas encore de soin.', lastDone: 'dernier le {date}', paused: 'en pause', editWhat: 'Modifier {what}', deleteWhat: 'Supprimer {what}',
      vetFirst: 'Les intervalles proposés sont un point de départ. L\'avis de votre vétérinaire passe en premier.',
      careKind: 'Quoi', careName: 'Nom', careNamePh: 'Nettoyage des oreilles, collyre…', repeatEvery: 'Répéter tous les', unitName_day: 'jours', unitName_week: 'semaines', unitName_month: 'mois', unitName_year: 'ans',
      every_day: { one: 'chaque jour', other: 'tous les {n} jours' }, every_week: { one: 'chaque semaine', other: 'toutes les {n} semaines' }, every_month: { one: 'chaque mois', other: 'tous les {n} mois' }, every_year: { one: 'chaque année', other: 'tous les {n} ans' },
      lastDoneQ: 'Fait la dernière fois le', nextDueQ: 'Prochaine fois (pour la déplacer)', nextDueHint: 'Laissez « Prochaine fois » vide pour la calculer depuis la dernière fois.', activeQ: 'Continuer à me le rappeler',
      careAdded: '{what} ajouté', careAddedN: { one: '1 soin ajouté', other: '{n} soins ajoutés' }, careDeleted: '{what} supprimé',
      suggestedFor: 'Soins proposés pour {name}', suggestedHint: 'Choisissez ce qu\'il faut ajouter. Si vous savez quand c\'était fait, indiquez la date.',
      careDoneToast: '{what} fait pour {name}. Prochaine fois : {date}', costQ: 'Coût ({cur})', note: 'Note', doneNotePh: 'Marque, lot, clinique…', whoDid: 'Qui l\'a fait', nobodySaid: 'Non précisé',
      snooze1: 'Me le rappeler demain', snooze3: 'Me le rappeler dans 3 jours', snooze7: 'Me le rappeler la semaine prochaine', snoozed: '{what} déplacé au {date}',
      skipOnce: 'Sauter cette fois (prochaine le {date})', skippedTo: '{what} sauté, prochaine le {date}', openPet: 'Ouvrir {name}',
      kind_vaccine: 'Rappel de vaccin', kind_rabies: 'Vaccin contre la rage', kind_deworm: 'Vermifuge', kind_flea: 'Antipuces et antitiques', kind_nails: 'Coupe des griffes', kind_brush: 'Brossage',
      kind_bath: 'Bain', kind_teeth: 'Nettoyage des dents', kind_checkup: 'Visite chez le vétérinaire', kind_litter: 'Changement complet de la litière', kind_cage: 'Nettoyage de la cage', kind_deepclean: 'Grand nettoyage de l\'habitat',
      kind_water: 'Changement d\'eau', kind_watertest: 'Test de l\'eau', kind_filter: 'Rinçage du filtre', kind_lamp: 'Nouvelle lampe UV', kind_custom: 'Autre soin',

      mealPlan: 'Heures des repas', addMeal: 'Ajouter un repas', addMealFor: 'Ajouter un repas pour {name}', editMeal: 'Modifier le repas', noMeals: 'Pas encore d\'heure de repas.',
      time: 'Heure', food: 'Nourriture', noFoodPicked: 'Aucune nourriture choisie', amount: 'Quantité', mealNotePh: 'Pâtée, eau tiède…', addFoodFirst: 'Ajoutez une nourriture plus bas pour décompter le stock à chaque repas.',
      mealAdded: 'Repas de {time} ajouté', mealDeleted: 'Repas supprimé',
      foodStock: 'Stock de nourriture', addFood: 'Ajouter une nourriture', editFood: 'Modifier la nourriture', noFoodLinked: 'Aucune nourriture n\'est encore liée à ces repas.', otherFoods: 'Autres nourritures :',
      foodName: 'Nom', foodNamePh: 'Croquettes, pâtée, foin…', measuredIn: 'Comptée en', unitGrams: 'grammes', unitPieces: 'pièces', packSize: 'Taille du paquet', packPrice: 'Prix du paquet ({cur})',
      leftNow: 'Reste maintenant', dailyUseQ: 'Utilisé par jour', dailyUsePh: 'selon les repas', foodHint: 'Petly retire chaque jour ce que mangent les repas, pour savoir quand le paquet sera fini.',
      linkMeals: 'L\'utiliser pour les repas de {name}', foodAdded: '{food} ajouté', foodDeleted: '{food} supprimé', foodNoUse: 'Liez-la à un repas ou indiquez la quantité par jour pour savoir quand elle sera finie',
      perDay: '{amount} par jour', sharedBy: 'pour {names}', buyBy: 'À acheter avant le {date}', boughtPack: 'Paquet acheté', countLeft: 'Compter ce qui reste',
      boughtWhat: '{food} acheté', refillHint: 'Un paquet fait {size}. Il s\'ajoute à ce qui reste.', howManyPacks: 'Combien de paquets', addToCosts: 'Ajouter {price} par paquet aux dépenses', refilled: 'Stock de {food} complété',
      err_noPack: 'Indiquez d\'abord la taille du paquet (Modifier la nourriture).', countWhat: 'Combien reste-t-il de {food} ?', countHint: 'Petly estime qu\'il reste environ {left}. Corrigez si besoin.',
      piecesN: { one: '{n} pièce', other: '{n} pièces' }, unit_g: 'g', unit_kgFood: 'kg', unit_kg: 'kg', unit_lb: 'lb',

      medsRunning: 'Traitements', addMed: 'Ajouter un traitement', addMedFor: 'Ajouter un traitement pour {name}', noMeds: 'Aucun traitement en cours.',
      medsVet: 'Suivez les consignes de votre vétérinaire pour la dose et la durée.', medsFinishedN: { one: 'Traitement terminé (1)', other: 'Traitements terminés ({n})' },
      everyHours: { one: 'toutes les heures', other: 'toutes les {n} heures' }, onceADay: 'une fois par jour', everyOtherDay: 'un jour sur deux', onceAWeek: 'une fois par semaine',
      forDays: { one: 'pendant {n} jour', other: 'pendant {n} jours' }, dosesGiven: '{a} sur {b} données', doseList: 'Doses', skipped: 'sautée', givenAt: 'donnée à {time}', nextDose: 'prochaine', notYet: 'à venir', tapToUndo: 'toucher pour annuler',
      nextDoseAt: 'Prochaine dose {when}', courseDone: 'Terminé le {date}', medName: 'Médicament', medNamePh: 'Antibiotique, gouttes…', dose: 'Dose', dosePh: '1 comprimé, 2 gouttes…',
      howOften: 'Fréquence', forHowLong: 'Pendant combien de jours', firstDose: 'Première dose', medNotePh: 'Avec le repas, oreille gauche…',
      medSummary: { one: '{n} dose, le {end}', other: '{n} doses, la dernière le {end}' }, medAdded: '{what} ajouté', medDeleted: '{what} supprimé',
      doseGiven: '{what} donné à {name}', doseSkipped: 'Dose de {what} sautée', doseUndone: 'Dose décochée',

      weightTitle: 'Poids', newWeight: 'Poids ({unit})', date: 'Date', latestOn: 'le {date}', changeSince: 'depuis le {date} ({pct} %)',
      weighingsN: { one: 'pesée', other: 'pesées' }, noWeights: 'Pas encore de poids. Pesez votre animal une fois par mois pour voir les changements tôt.',
      bigChange: 'C\'est un changement de 10 % ou plus en peu de temps. Cela vaut peut-être la peine d\'en parler à votre vétérinaire.', weightChart: 'Poids dans le temps', weightSaved: '{name} : {w} enregistré',

      hist_all: 'Tout', hist_care: 'Soins', hist_vet: 'Vétérinaire', hist_weight: 'Poids', hist_dose: 'Traitements', hist_note: 'Notes', hist_symptom: 'Symptômes', hist_costs: 'Avec un coût',
      noHistory: 'Rien de noté pour l\'instant.', olderInCsv: 'Les plus anciens sont dans l\'export CSV (Réglages).', byName: 'par {name}',
      type_care: 'Soin', type_vet: 'Visite vétérinaire', type_weight: 'Poids', type_note: 'Note', type_expense: 'Dépense', type_symptom: 'Symptôme', type_dose: 'Dose de traitement', type_food: 'Nourriture',
      logSomething: 'Noter', whatToLog: 'Quoi noter', pet: 'Animal', category: 'Catégorie', details: 'Détails', logged: '{what} enregistré pour {name}',
      logPh_weight: 'Après le petit-déjeuner, sur la balance…', logPh_vet: 'Motif, ce qu\'a dit le vétérinaire, la suite…', logPh_expense: 'Jouet, caisse de transport, assurance…', logPh_note: 'Tout ce qui mérite d\'être retenu', logPh_symptom: 'Ce que vous avez vu, quand, combien de fois…',
      cat_food: 'Nourriture', cat_vet: 'Vétérinaire', cat_meds: 'Médicaments et traitements', cat_grooming: 'Toilettage', cat_supplies: 'Fournitures', cat_other: 'Autre',

      costsTitle: 'Dépenses', costsHint: 'Ce que coûtent vos animaux : nourriture achetée, soins et autres dépenses.', addExpense: 'Ajouter une dépense',
      thisMonth: 'Ce mois-ci', thisYear: 'En {y}', perMonthAvg: 'Par mois, en moyenne', last12: 'Les 12 derniers mois', byCategory: 'Par catégorie en {y}', byPet: 'Par animal en {y}',
      recentCosts: 'Dernières dépenses', noCosts: 'Pas encore de dépense. Ajoutez un prix en notant une visite, un soin ou un sac de croquettes.', exportCsv: 'Exporter en CSV',

      sitterTitle: 'Fiche de garde', sitterHint: 'Vous partez ? Choisissez les dates et Petly écrit ce que la personne qui garde vos animaux doit savoir.',
      awayFrom: 'Du', awayTo: 'Au', sitterExtra: 'Notes en plus pour la garde', sitterExtraPh: 'Double des clés chez la voisine, la litière est sous l\'évier…',
      sheetTitle: 'Soins des animaux, du {from} au {to}', pickPets: 'Choisissez au moins un animal.', sheetMeals: 'Repas, chaque jour', sheetMeds: 'Traitements', sheetCare: 'Soins à faire', alreadyDue: 'déjà à faire',
      sheetFoodShort: '{food} risque d\'être fini vers le {date}. Merci d\'en racheter.', sheetNotes: 'Notes', sheetVet: 'Vétérinaire', sheetExtra: 'Aussi', sheetFooter: 'Fait avec Petly',

      theme: 'Thème', theme_system: 'Comme l\'appareil', theme_light: 'Clair', theme_dark: 'Sombre', currency: 'Devise', weightUnit: 'Unité de poids',
      leadDays: 'Jours d\'avance pour racheter', household: 'Personnes qui aident', householdPh: 'Inès, Yanis', householdHint: 'Séparez les noms par des virgules. Vous pourrez ensuite dire qui a nourri, donné une dose ou fait un soin.',
      vetContact: 'Vétérinaire', vetName: 'Clinique ou vétérinaire', vetPhone: 'Téléphone', vetAddress: 'Adresse',
      yourData: 'Vos données', backup: 'Enregistrer une sauvegarde', restore: 'Restaurer une sauvegarde', exportIcs: 'Ajouter les soins à un agenda', eraseAll: 'Tout effacer',
      eraseQ: 'Tout effacer ?', eraseHint: 'Tous les animaux, soins, repas, traitements et notes de cet appareil seront supprimés. Enregistrez d\'abord une sauvegarde si vous voulez pouvoir les récupérer.', erased: 'Tout a été effacé',
      restoreBad: 'Ce fichier n\'est pas une sauvegarde Petly', restored: { one: '{n} animal restauré', other: '{n} animaux restaurés' },
      shortcuts: 'Clavier', shortcutsList: 'T aujourd\'hui · P animaux · C dépenses · S fiche de garde · N ajouter un animal · L noter · Z annuler · Échap fermer',
      csvDate: 'Date', csvPet: 'Animal', csvType: 'Type', csvWhat: 'Quoi', csvWeight: 'Poids (kg)', csvCost: 'Coût', csvCategory: 'Catégorie', csvBy: 'Par', csvNote: 'Note',

      err_name: 'Donnez-lui un nom.', err_pet: 'Choisissez un animal.', err_date: 'Choisissez une date.', err_weight: 'Indiquez un poids supérieur à zéro.', err_cost: 'Indiquez un coût, comme 1500 ou 12,50.',
      err_time: 'Choisissez une heure.', err_amount: 'Indiquez un nombre, comme 30 ou 1,5.', err_every: 'Indiquez un nombre entier de 1 à 999.', err_days: 'Indiquez un nombre de jours de 1 à 365.',
      err_start: 'Choisissez la date et l\'heure de la première dose.', err_future: 'Cette date est dans le futur.', err_text: 'Écrivez quelques mots.', err_pickOne: 'Choisissez-en au moins un.',
      err_lead: 'Indiquez un nombre de jours de 0 à 30.', err_care: 'Ce soin n\'existe plus.', err_food: 'Cette nourriture n\'existe plus.'
    },

    ar: {
      pageTitle: 'Petly: دفتر رعاية حيواناتك', tagline: 'رعاية في وقتها',
      metaDescription: 'تابع حيواناتك: اللقاحات وعلاج البراغيث والديدان والعناية والوجبات ومخزون الطعام وجرعات الدواء والوزن والمصاريف، مع ورقة لمن يعتني بها في غيابك. خاص ويعمل دون اتصال.',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', language: 'اللغة', toggleTheme: 'الوضع الفاتح أو الداكن', settings: 'الإعدادات',
      tabToday: 'اليوم', tabPets: 'الحيوانات', tabCosts: 'المصاريف', tabSitter: 'ورقة الرعاية', dueBadge: 'مهام اليوم',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تم التراجع', save: 'حفظ', saved: 'تم الحفظ', saveFailed: 'تعذّر الحفظ على هذا الجهاز',
      add: 'إضافة', edit: 'تعديل', delete: 'حذف', deleted: 'تم الحذف', more: 'المزيد', optional: 'اختياري', done: 'تم', somethingWrong: 'لم ينجح ذلك. لم يتغيّر شيء.',
      copied: 'تم النسخ', copyFailed: 'تعذّر النسخ', share: 'مشاركة', copy: 'نسخ', print: 'طباعة',

      welcomeTitle: 'كل حيوان يلقى رعايته في وقتها',
      welcomeHint: 'يتذكر Petly اللقاحات وقطرات البراغيث ودواء الديدان وقص الأظافر وتغيير الرمل، ويحسب ما بقي في كيس الطعام، ويتابع الدواء جرعةً جرعة، فلا يُنسى شيء.',
      pitch1: 'خطة رعاية للقطط والكلاب والأرانب والطيور والقوارض والأسماك والسلاحف، جاهزة بلمسة',
      pitch2: 'وجبات اليوم ومن قدّمها، وتنبيه قبل أن ينفد الطعام',
      pitch3: 'جرعات الدواء واحدة تلو الأخرى، ومنحنى الوزن، والسجل كاملًا',
      pitch4: 'كم تكلّف حيواناتك كل شهر، وورقة لمن يعتني بها حين تسافر',
      addFirstPet: 'أضف حيوانك الأول', trySample: 'جرّب بأمثلة', sampleLoaded: 'أُضيفت الأمثلة',
      privacyNote: 'كل شيء يبقى على هذا الجهاز. بلا حساب وبلا تتبع.',

      helloMorning: 'صباح الخير', helloAfternoon: 'نهارك سعيد', helloEvening: 'مساء الخير', helloNight: 'تصبح على خير',
      openToday: { zero: 'لا شيء ينتظرك اليوم', one: 'أمر واحد ينتظرك اليوم', two: 'أمران ينتظرانك اليوم', few: '{n} أمور تنتظرك اليوم', many: '{n} أمرًا ينتظرك اليوم', other: '{n} أمر ينتظرك اليوم' },
      allDoneToday: 'لم يبقَ شيء لليوم',
      showPets: 'الحيوانات المعروضة', allPets: 'الكل', mealsToday: 'وجبات اليوم', fedOf: 'قُدّمت {a} من {b}', meal: 'وجبة',
      markFed: 'تأشير الوجبة كمقدّمة', markNotFed: 'إلغاء تأشير الوجبة', fedAt: 'قُدّمت الساعة {time}', lateMeal: 'متأخرة', fedToast: 'أُشّرت وجبة {name} للساعة {time}', unfedToast: 'أُلغي تأشير الوجبة',
      groupOverdue: 'متأخر', groupToday: 'اليوم', groupSoon: 'هذا الأسبوع', groupLater: 'قادم', showAllN: { zero: 'عرض الكل', one: 'عرض الكل', two: 'عرض الكل ({n})', few: 'عرض الكل ({n})', many: 'عرض الكل ({n})', other: 'عرض الكل ({n})' },
      nothingDue: 'كل شيء في وقته. لا شيء مستحق هذا الأسبوع.', noMealsHint: 'أضف أوقات الوجبات في تبويب الطعام لكل حيوان لتؤشّرها هنا كل يوم.',
      neverLogged: 'لم يُسجَّل بعد',
      daysLate: { zero: 'متأخر {n} يوم', one: 'متأخر يومًا واحدًا', two: 'متأخر يومين', few: 'متأخر {n} أيام', many: 'متأخر {n} يومًا', other: 'متأخر {n} يوم' },
      dueToday: 'اليوم', tomorrow: 'غدًا',
      inDays: { zero: 'بعد {n} يوم', one: 'بعد يوم واحد', two: 'بعد يومين', few: 'بعد {n} أيام', many: 'بعد {n} يومًا', other: 'بعد {n} يوم' },
      moreFor: 'المزيد عن {what}', given: 'أُعطيت', skipDose: 'تخطٍّ', doseLate: 'متأخرة', doseOf: 'الجرعة {a} من {b}',
      buyFood: 'اشترِ {food}', foodOut: 'نفد غالبًا',
      foodLeftDays: { zero: 'يكفي أقل من يوم', one: 'يكفي يومًا واحدًا', two: 'يكفي يومين', few: 'يكفي {n} أيام', many: 'يكفي {n} يومًا', other: 'يكفي {n} يوم' },
      runsOut: 'ينفد يوم {date}', bought: 'اشتريته',
      birthdayToday: 'اليوم عيد ميلاد {name}، العمر الآن: {n}!', birthdaySoon: 'عيد ميلاد {name} يوم {date}، العمر: {n}', birthdayTodayShort: 'عيد ميلاده اليوم', birthdayIn: 'عيد ميلاده يوم {date} (العمر: {n})',

      yourPets: 'حيواناتك', petsN: { zero: 'لا حيوانات', one: 'حيوان واحد', two: 'حيوانان', few: '{n} حيوانات', many: '{n} حيوانًا', other: '{n} حيوان' },
      addPet: 'إضافة حيوان', noPets: 'لا حيوانات بعد.', nothingPlanned: 'لا شيء مخطط',
      archivedN: { zero: 'في الأرشيف ({n})', one: 'في الأرشيف ({n})', two: 'في الأرشيف ({n})', few: 'في الأرشيف ({n})', many: 'في الأرشيف ({n})', other: 'في الأرشيف ({n})' },
      archived: 'في الأرشيف', archive: 'أرشفة', bringBack: 'إرجاع',
      humanYears: { zero: '≈ {n} بعمر الإنسان', one: '≈ {n} بعمر الإنسان', two: '≈ {n} بعمر الإنسان', few: '≈ {n} بعمر الإنسان', many: '≈ {n} بعمر الإنسان', other: '≈ {n} بعمر الإنسان' },
      stage_young_cat: 'هريرة', stage_young_dog: 'جرو', stage_young_other: 'صغير', stage_adult: 'بالغ', stage_senior: 'مسنّ',
      yearsN: { zero: '{n} سنة', one: 'سنة واحدة', two: 'سنتان', few: '{n} سنوات', many: '{n} سنة', other: '{n} سنة' },
      monthsN: { zero: '{n} شهر', one: 'شهر واحد', two: 'شهران', few: '{n} أشهر', many: '{n} شهرًا', other: '{n} شهر' },
      weeksN: { zero: '{n} أسبوع', one: 'أسبوع واحد', two: 'أسبوعان', few: '{n} أسابيع', many: '{n} أسبوعًا', other: '{n} أسبوع' },
      yearsMonths: '{y} و{m}',
      petGone: 'هذا الحيوان لم يعد هنا.', editPet: 'تعديل الحيوان', chipShort: 'الشريحة {chip}', spayed: 'معقّمة', neutered: 'معقّم',
      tabCare: 'الرعاية', tabFood: 'الطعام', tabMeds: 'الدواء', tabWeight: 'الوزن', tabHistory: 'السجل',

      species: 'نوع الحيوان', species_cat: 'قط', species_dog: 'كلب', species_rabbit: 'أرنب', species_bird: 'طائر', species_small: 'قارض صغير', species_fish: 'سمكة', species_turtle: 'سلحفاة', species_other: 'آخر',
      sex: 'الجنس', sex_: 'غير محدد', sex_f: 'أنثى', sex_m: 'ذكر',
      petName: 'الاسم', breed: 'السلالة', birthDate: 'تاريخ الميلاد', birthGuess: 'تاريخ الميلاد تقريبي', neuteredQ: 'معقّم',
      colour: 'اللون', colourN: 'اللون {n}', chip: 'رقم الشريحة', petNotes: 'ملاحظات', petNotesPh: 'عادات، مخاوف، حساسية، مكان الطوق…',
      addPhoto: 'إضافة صورة', changePhoto: 'تغيير الصورة', removePhoto: 'إزالة الصورة', photoFailed: 'تعذّرت قراءة هذه الصورة',
      startPlan: 'ابدأ بخطة رعاية مقترحة', startPlanHint: 'لقاحات وعلاج الطفيليات والعناية والتنظيف حسب نوع الحيوان. يمكنك تعديل كل بند.',
      petAdded: 'أُضيف {name}', petArchived: 'نُقل {name} إلى الأرشيف', petBack: 'عاد {name}', petDeleted: 'حُذف {name}',
      deletePetQ: 'حذف {name}؟', deletePetHint: 'سيُحذف الحيوان مع خطة رعايته ووجباته وأدويته وسجله. انقله إلى الأرشيف بدلًا من ذلك لتحتفظ بالسجل.',

      carePlan: 'خطة الرعاية', addCare: 'إضافة رعاية', addCareFor: 'إضافة رعاية لـ{name}',
      addSuggestedN: { zero: 'إضافة المقترح ({n})', one: 'إضافة المقترح ({n})', two: 'إضافة المقترح ({n})', few: 'إضافة المقترح ({n})', many: 'إضافة المقترح ({n})', other: 'إضافة المقترح ({n})' },
      setLastHint: { zero: 'بنود بلا تاريخ: {n}.', one: 'بند واحد بلا تاريخ بعد. اضغط تعديل وأدخل متى تمّ آخر مرة ليكون الموعد التالي صحيحًا.', two: 'بندان بلا تاريخ بعد. اضغط تعديل وأدخل متى تمّ كلٌّ منهما آخر مرة لتكون المواعيد صحيحة.', few: '{n} بنود بلا تاريخ بعد. اضغط تعديل وأدخل متى تمّ كلٌّ منها آخر مرة لتكون المواعيد صحيحة.', many: '{n} بندًا بلا تاريخ بعد. اضغط تعديل وأدخل متى تمّ كلٌّ منها آخر مرة لتكون المواعيد صحيحة.', other: '{n} بند بلا تاريخ بعد. اضغط تعديل وأدخل متى تمّ كلٌّ منها آخر مرة لتكون المواعيد صحيحة.' },
      noCare: 'لا بنود رعاية بعد.', lastDone: 'آخر مرة {date}', paused: 'متوقف', editWhat: 'تعديل {what}', deleteWhat: 'حذف {what}',
      vetFirst: 'المدد المقترحة نقطة بداية فقط. رأي الطبيب البيطري يأتي أولًا.',
      careKind: 'ماذا', careName: 'الاسم', careNamePh: 'تنظيف الأذنين، قطرة العين…', repeatEvery: 'يتكرر كل', unitName_day: 'أيام', unitName_week: 'أسابيع', unitName_month: 'أشهر', unitName_year: 'سنوات',
      every_day: { zero: 'كل {n} يوم', one: 'كل يوم', two: 'كل يومين', few: 'كل {n} أيام', many: 'كل {n} يومًا', other: 'كل {n} يوم' },
      every_week: { zero: 'كل {n} أسبوع', one: 'كل أسبوع', two: 'كل أسبوعين', few: 'كل {n} أسابيع', many: 'كل {n} أسبوعًا', other: 'كل {n} أسبوع' },
      every_month: { zero: 'كل {n} شهر', one: 'كل شهر', two: 'كل شهرين', few: 'كل {n} أشهر', many: 'كل {n} شهرًا', other: 'كل {n} شهر' },
      every_year: { zero: 'كل {n} سنة', one: 'كل سنة', two: 'كل سنتين', few: 'كل {n} سنوات', many: 'كل {n} سنة', other: 'كل {n} سنة' },
      lastDoneQ: 'آخر مرة', nextDueQ: 'المرة القادمة (لتغيير الموعد)', nextDueHint: 'اترك «المرة القادمة» فارغة ليُحسب الموعد من آخر مرة.', activeQ: 'استمر في تذكيري',
      careAdded: 'أُضيف {what}',
      careAddedN: { zero: 'لم يُضف شيء', one: 'أُضيف بند واحد', two: 'أُضيف بندان', few: 'أُضيفت {n} بنود', many: 'أُضيف {n} بندًا', other: 'أُضيف {n} بند' },
      careDeleted: 'حُذف {what}',
      suggestedFor: 'رعاية مقترحة لـ{name}', suggestedHint: 'اختر ما تريد إضافته. إن كنت تعرف متى تمّ آخر مرة فأدخل التاريخ.',
      careDoneToast: 'تمّ {what} لـ{name}. المرة القادمة: {date}', costQ: 'التكلفة ({cur})', note: 'ملاحظة', doneNotePh: 'العلامة، الدفعة، العيادة…', whoDid: 'من قام به', nobodySaid: 'غير محدد',
      snooze1: 'ذكّرني غدًا', snooze3: 'ذكّرني بعد 3 أيام', snooze7: 'ذكّرني الأسبوع القادم', snoozed: 'نُقل {what} إلى {date}',
      skipOnce: 'تخطَّ هذه المرة (القادمة {date})', skippedTo: 'تُخطّي {what}، المرة القادمة {date}', openPet: 'فتح {name}',
      kind_vaccine: 'جرعة لقاح منشّطة', kind_rabies: 'لقاح داء الكلب', kind_deworm: 'دواء الديدان', kind_flea: 'علاج البراغيث والقراد', kind_nails: 'قص الأظافر', kind_brush: 'تمشيط',
      kind_bath: 'استحمام', kind_teeth: 'تنظيف الأسنان', kind_checkup: 'فحص عند البيطري', kind_litter: 'تغيير الرمل كاملًا', kind_cage: 'تنظيف القفص', kind_deepclean: 'تنظيف شامل للمسكن',
      kind_water: 'تغيير الماء', kind_watertest: 'فحص الماء', kind_filter: 'غسل الفلتر', kind_lamp: 'مصباح أشعة فوق بنفسجية جديد', kind_custom: 'رعاية أخرى',

      mealPlan: 'أوقات الوجبات', addMeal: 'إضافة وجبة', addMealFor: 'إضافة وجبة لـ{name}', editMeal: 'تعديل الوجبة', noMeals: 'لا أوقات وجبات بعد.',
      time: 'الوقت', food: 'الطعام', noFoodPicked: 'بلا طعام محدد', amount: 'الكمية', mealNotePh: 'طعام رطب، ماء دافئ…', addFoodFirst: 'أضف طعامًا في الأسفل ليُخصم المخزون مع كل وجبة.',
      mealAdded: 'أُضيفت وجبة الساعة {time}', mealDeleted: 'حُذفت الوجبة',
      foodStock: 'مخزون الطعام', addFood: 'إضافة طعام', editFood: 'تعديل الطعام', noFoodLinked: 'لا طعام مرتبط بهذه الوجبات بعد.', otherFoods: 'أطعمة أخرى:',
      foodName: 'الاسم', foodNamePh: 'طعام جاف، طعام رطب، تبن…', measuredIn: 'يُحسب بـ', unitGrams: 'الغرام', unitPieces: 'القطعة', packSize: 'حجم العبوة', packPrice: 'سعر العبوة ({cur})',
      leftNow: 'المتبقي الآن', dailyUseQ: 'الاستهلاك اليومي', dailyUsePh: 'من الوجبات', foodHint: 'يخصم Petly كل يوم ما تستهلكه الوجبات من المتبقي، ليعرف متى تنفد العبوة.',
      linkMeals: 'استخدمه لوجبات {name}', foodAdded: 'أُضيف {food}', foodDeleted: 'حُذف {food}', foodNoUse: 'اربطه بوجبة أو أدخل الاستهلاك اليومي لتعرف متى ينفد',
      perDay: '{amount} في اليوم', sharedBy: 'لـ{names}', buyBy: 'اشترِ قبل {date}', boughtPack: 'اشتريت عبوة', countLeft: 'عُدّ المتبقي',
      boughtWhat: 'اشتريت {food}', refillHint: 'العبوة الواحدة {size}، وتُضاف إلى المتبقي الآن.', howManyPacks: 'كم عبوة', addToCosts: 'أضف {price} لكل عبوة إلى المصاريف', refilled: 'زيد مخزون {food}',
      err_noPack: 'أدخل حجم العبوة أولًا (تعديل الطعام).', countWhat: 'كم بقي من {food}؟', countHint: 'يقدّر Petly أن المتبقي نحو {left}. صحّحه إن لزم.',
      piecesN: { zero: '{n} قطعة', one: 'قطعة واحدة', two: 'قطعتان', few: '{n} قطع', many: '{n} قطعة', other: '{n} قطعة' },
      unit_g: 'غ', unit_kgFood: 'كغ', unit_kg: 'كغ', unit_lb: 'رطل',

      medsRunning: 'الأدوية الجارية', addMed: 'إضافة دواء', addMedFor: 'إضافة دواء لـ{name}', noMeds: 'لا دواء جارٍ.',
      medsVet: 'اتبع تعليمات الطبيب البيطري في الجرعة والمدة.',
      medsFinishedN: { zero: 'أدوية انتهت ({n})', one: 'دواء انتهى ({n})', two: 'أدوية انتهت ({n})', few: 'أدوية انتهت ({n})', many: 'أدوية انتهت ({n})', other: 'أدوية انتهت ({n})' },
      everyHours: { zero: 'كل {n} ساعة', one: 'كل ساعة', two: 'كل ساعتين', few: 'كل {n} ساعات', many: 'كل {n} ساعة', other: 'كل {n} ساعة' },
      onceADay: 'مرة في اليوم', everyOtherDay: 'يومًا بعد يوم', onceAWeek: 'مرة في الأسبوع',
      forDays: { zero: 'لمدة {n} يوم', one: 'لمدة يوم واحد', two: 'لمدة يومين', few: 'لمدة {n} أيام', many: 'لمدة {n} يومًا', other: 'لمدة {n} يوم' },
      dosesGiven: 'أُعطيت {a} من {b}', doseList: 'الجرعات', skipped: 'تُخطّيت', givenAt: 'أُعطيت الساعة {time}', nextDose: 'التالية', notYet: 'لاحقًا', tapToUndo: 'اضغط للتراجع',
      nextDoseAt: 'الجرعة التالية {when}', courseDone: 'انتهى في {date}', medName: 'الدواء', medNamePh: 'مضاد حيوي، قطرة أذن…', dose: 'الجرعة', dosePh: 'قرص واحد، قطرتان…',
      howOften: 'كم مرة', forHowLong: 'لكم يومًا', firstDose: 'الجرعة الأولى', medNotePh: 'مع الطعام، في الأذن اليسرى…',
      medSummary: { zero: '{n} جرعة، آخرها {end}', one: 'جرعة واحدة، في {end}', two: 'جرعتان، آخرهما {end}', few: '{n} جرعات، آخرها {end}', many: '{n} جرعة، آخرها {end}', other: '{n} جرعة، آخرها {end}' },
      medAdded: 'أُضيف {what}', medDeleted: 'حُذف {what}',
      doseGiven: 'أُعطي {what} لـ{name}', doseSkipped: 'تُخطّيت جرعة {what}', doseUndone: 'أُلغي تأشير الجرعة',

      weightTitle: 'الوزن', newWeight: 'الوزن ({unit})', date: 'التاريخ', latestOn: 'يوم {date}', changeSince: 'منذ {date} ({pct}%)',
      weighingsN: { zero: 'مرات الوزن', one: 'مرة وزن', two: 'مرتا وزن', few: 'مرات وزن', many: 'مرة وزن', other: 'مرة وزن' },
      noWeights: 'لا أوزان بعد. زِن حيوانك مرة في الشهر لتلاحظ التغيّرات مبكرًا.',
      bigChange: 'هذا تغيّر بنسبة 10% أو أكثر في وقت قصير. قد يكون من المفيد سؤال الطبيب البيطري.', weightChart: 'الوزن عبر الوقت', weightSaved: '{name}: حُفظ {w}',

      hist_all: 'الكل', hist_care: 'الرعاية', hist_vet: 'زيارات البيطري', hist_weight: 'الوزن', hist_dose: 'الدواء', hist_note: 'الملاحظات', hist_symptom: 'الأعراض', hist_costs: 'بتكلفة',
      noHistory: 'لم يُسجَّل شيء بعد.', olderInCsv: 'الأقدم موجود في تصدير CSV (الإعدادات).', byName: 'بواسطة {name}',
      type_care: 'رعاية', type_vet: 'زيارة البيطري', type_weight: 'الوزن', type_note: 'ملاحظة', type_expense: 'مصروف', type_symptom: 'عَرَض', type_dose: 'جرعة دواء', type_food: 'طعام',
      logSomething: 'تسجيل', whatToLog: 'ماذا تسجّل', pet: 'الحيوان', category: 'الفئة', details: 'التفاصيل', logged: 'حُفظ {what} لـ{name}',
      logPh_weight: 'بعد الفطور، على ميزان الحمّام…', logPh_vet: 'السبب، ما قاله البيطري، الخطوات التالية…', logPh_expense: 'لعبة، حقيبة نقل، تأمين…', logPh_note: 'أي شيء يستحق التذكّر', logPh_symptom: 'ما رأيته، متى، وكم مرة…',
      cat_food: 'الطعام', cat_vet: 'البيطري', cat_meds: 'الأدوية والعلاجات', cat_grooming: 'العناية', cat_supplies: 'المستلزمات', cat_other: 'أخرى',

      costsTitle: 'المصاريف', costsHint: 'كم تكلّف حيواناتك: الطعام المشترى والرعاية والمصاريف الأخرى.', addExpense: 'إضافة مصروف',
      thisMonth: 'هذا الشهر', thisYear: 'في {y}', perMonthAvg: 'في الشهر، كمتوسط', last12: 'آخر 12 شهرًا', byCategory: 'حسب الفئة في {y}', byPet: 'حسب الحيوان في {y}',
      recentCosts: 'الأحدث', noCosts: 'لا مصاريف بعد. أضف سعرًا حين تسجّل زيارة أو رعاية أو كيس طعام.', exportCsv: 'تصدير CSV',

      sitterTitle: 'ورقة الرعاية', sitterHint: 'مسافر؟ اختر التواريخ ويكتب Petly ما يحتاج معرفته من يعتني بحيواناتك.',
      awayFrom: 'من', awayTo: 'إلى', sitterExtra: 'ملاحظات إضافية لمن يعتني بها', sitterExtraPh: 'نسخة المفتاح عند الجارة، الرمل تحت المغسلة…',
      sheetTitle: 'رعاية الحيوانات، من {from} إلى {to}', pickPets: 'اختر حيوانًا واحدًا على الأقل.', sheetMeals: 'الوجبات، كل يوم', sheetMeds: 'الدواء', sheetCare: 'رعاية مستحقة', alreadyDue: 'مستحق من قبل',
      sheetFoodShort: 'قد ينفد {food} نحو {date}. يرجى شراء المزيد.', sheetNotes: 'ملاحظات', sheetVet: 'البيطري', sheetExtra: 'أيضًا', sheetFooter: 'صُنعت بـ Petly',

      theme: 'المظهر', theme_system: 'مثل الجهاز', theme_light: 'فاتح', theme_dark: 'داكن', currency: 'العملة', weightUnit: 'وحدة الوزن',
      leadDays: 'أيام مسبقة لشراء الطعام', household: 'من يساعد', householdPh: 'سارة، آدم', householdHint: 'افصل الأسماء بفواصل. ستتمكن بعدها من ذكر من أطعم أو أعطى جرعة أو قام برعاية.',
      vetContact: 'البيطري', vetName: 'العيادة أو الطبيب', vetPhone: 'الهاتف', vetAddress: 'العنوان',
      yourData: 'بياناتك', backup: 'حفظ نسخة احتياطية', restore: 'استعادة نسخة احتياطية', exportIcs: 'إضافة مواعيد الرعاية إلى تقويم', eraseAll: 'مسح كل شيء',
      eraseQ: 'مسح كل شيء؟', eraseHint: 'ستُحذف كل الحيوانات وبنود الرعاية والوجبات والأدوية والسجلات من هذا الجهاز. احفظ نسخة احتياطية أولًا إن أردت استرجاعها.', erased: 'مُسح كل شيء',
      restoreBad: 'هذا الملف ليس نسخة احتياطية من Petly',
      restored: { zero: 'لم يُستعد شيء', one: 'استُعيد حيوان واحد', two: 'استُعيد حيوانان', few: 'استُعيدت {n} حيوانات', many: 'استُعيد {n} حيوانًا', other: 'استُعيد {n} حيوان' },
      shortcuts: 'لوحة المفاتيح', shortcutsList: 'T اليوم · P الحيوانات · C المصاريف · S ورقة الرعاية · N إضافة حيوان · L تسجيل · Z تراجع · Esc إغلاق',
      csvDate: 'التاريخ', csvPet: 'الحيوان', csvType: 'النوع', csvWhat: 'ماذا', csvWeight: 'الوزن (كغ)', csvCost: 'التكلفة', csvCategory: 'الفئة', csvBy: 'بواسطة', csvNote: 'ملاحظة',

      err_name: 'أعطه اسمًا من فضلك.', err_pet: 'اختر حيوانًا.', err_date: 'اختر تاريخًا من فضلك.', err_weight: 'أدخل وزنًا أكبر من صفر.', err_cost: 'أدخل تكلفة، مثل 1500 أو 12.50.',
      err_time: 'اختر وقتًا من فضلك.', err_amount: 'أدخل رقمًا، مثل 30 أو 1.5.', err_every: 'أدخل عددًا صحيحًا من 1 إلى 999.', err_days: 'أدخل عدد أيام من 1 إلى 365.',
      err_start: 'اختر تاريخ الجرعة الأولى ووقتها.', err_future: 'هذا التاريخ في المستقبل.', err_text: 'اكتب بضع كلمات.', err_pickOne: 'اختر واحدًا على الأقل.',
      err_lead: 'أدخل عدد أيام من 0 إلى 30.', err_care: 'بند الرعاية هذا لم يعد موجودًا.', err_food: 'هذا الطعام لم يعد موجودًا.'
    }
  };

  // Example pets and names that suit each language, for "Try with examples".
  var SAMPLE = {
    en: { household: ['Sara', 'Adam'], cat: 'Mimi', catBreed: 'Tabby', catNotes: 'Hides under the bed during storms. Loves the window seat.', dog: 'Rex', dogBreed: 'Labrador', dogNotes: 'Pulls on the lead near other dogs. Lead and poo bags by the door.', fish: 'Nemo',
      catFood: 'Cat kibble', dogFood: 'Dog kibble', fishFood: 'Fish pellets', medName: 'Ear drops', medDose: '3 drops', medNote: 'Right ear, then massage',
      vetNote: 'Ear infection. Drops for a week, check again if still scratching.', symptom: 'Scratching his right ear and shaking his head', catNote: 'Started eating more slowly, keep an eye on it',
      litterBuy: 'Litter, 2 bags', groomer: 'Groomer', tank: 'New filter and plants', vetName: 'Green Paws Clinic' },
    fr: { household: ['Inès', 'Yanis'], cat: 'Minou', catBreed: 'Européen', catNotes: 'Se cache sous le lit pendant l\'orage. Adore le rebord de la fenêtre.', dog: 'Rex', dogBreed: 'Labrador', dogNotes: 'Tire en laisse près des autres chiens. Laisse et sacs près de la porte.', fish: 'Bulle',
      catFood: 'Croquettes chat', dogFood: 'Croquettes chien', fishFood: 'Granulés poisson', medName: 'Gouttes auriculaires', medDose: '3 gouttes', medNote: 'Oreille droite, puis masser',
      vetNote: 'Otite. Gouttes pendant une semaine, revoir s\'il se gratte encore.', symptom: 'Se gratte l\'oreille droite et secoue la tête', catNote: 'Mange plus lentement, à surveiller',
      litterBuy: 'Litière, 2 sacs', groomer: 'Toiletteur', tank: 'Nouveau filtre et plantes', vetName: 'Clinique des Platanes' },
    ar: { household: ['سارة', 'آدم'], cat: 'مشمش', catBreed: 'محلي', catNotes: 'يختبئ تحت السرير وقت العاصفة. يحب الجلوس قرب النافذة.', dog: 'ريكس', dogBreed: 'لابرادور', dogNotes: 'يشدّ الطوق قرب الكلاب الأخرى. الطوق والأكياس قرب الباب.', fish: 'فقاعة',
      catFood: 'طعام قطط جاف', dogFood: 'طعام كلاب جاف', fishFood: 'حبيبات سمك', medName: 'قطرة أذن', medDose: '3 قطرات', medNote: 'الأذن اليمنى ثم التدليك',
      vetNote: 'التهاب في الأذن. قطرة لمدة أسبوع، ومراجعة إن استمر الحك.', symptom: 'يحك أذنه اليمنى ويهز رأسه', catNote: 'صار يأكل ببطء، تجب المتابعة',
      litterBuy: 'رمل، كيسان', groomer: 'حلاقة وتنظيف', tank: 'فلتر ونباتات جديدة', vetName: 'عيادة الرحمة البيطرية' }
  };

  var rules = {};
  function pluralForm(lang, n) {
    var loc = (LANGS[lang] || LANGS.en).locale;
    if (!rules[loc]) {
      try { rules[loc] = new Intl.PluralRules(loc); } catch (e) { rules[loc] = { select: function (x) { return x === 1 ? 'one' : 'other'; } }; }
    }
    return rules[loc].select(n);
  }

  function t(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = key in table ? table[key] : STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = vars && typeof vars.n === 'number' ? vars.n : 0;
      v = v[pluralForm(lang in STRINGS ? lang : 'en', n)] || v.other;
    }
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }

  function detect(list) {
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS[code]) return code;
    }
    return 'en';
  }

  function sample(lang) { var s = SAMPLE[lang] || SAMPLE.en; var out = {}; for (var k in s) out[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; return out; }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, detect: detect, sample: sample };
});
