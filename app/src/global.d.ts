export {};

declare global {
  interface Window {
    wsg: {
      getVersion: () => Promise<string>;
      content: {
        listArticles: () => Promise<Array<{ slug: string; title: string; category: string; tags: string[]; icon: string; path: string }>>;
        getArticle: (slug: string) => Promise<null | { slug: string; title: string; category: string; tags: string[]; icon: string; path: string; body: string }>;
      };
      search: {
        query: (q: string, opts?: { limit?: number; category?: string | null }) => Promise<Array<{ slug: string; title: string; category: string; snippet: string; score: number }>>;
        reindex: () => Promise<{ ok: boolean; count: number }>;
      };
      maps: {
        status: () => Promise<{ ok: boolean; baseUrl: string }>;
        listPacks: () => Promise<Array<{ id: number; name: string; type: string; filePath: string; createdAt: string }>>;
        addPack: (pack: { name: string; type: 'pmtiles'; filePath: string }) => Promise<any>;
        removePack: (id: number) => Promise<any>;

        markersList: () => Promise<Array<{ id: number; name: string; type: string; note: string; lat: number; lon: number; tags: string[]; createdAt: string }>>;
        markersAdd: (payload: { name: string; type?: string; note?: string; lat: number; lon: number; tags?: string[] }) => Promise<any>;
        markersRemove: (id: number) => Promise<any>;
        markersSetHome: (payload: { name?: string; note?: string; lat: number; lon: number }) => Promise<any>;
      };

      settings: {
        get: (key: string) => Promise<any>;
        set: (payload: { key: string; value: any }) => Promise<any>;
      };
      templates: {
        checklists: () => Promise<Array<{ id: string; name: string; items: string[] }>>;
      };
      quickIndex: {
        list: () => Promise<Array<{ id: string; title: string; tags: string[]; actions: Array<{ type: 'open' | 'route'; label: string; target: string }> }>>;
      };
      highlights: {
        list: (slug: string) => Promise<Array<{ id: number; slug: string; quote: string; note: string; createdAt: string }>>;
        add: (payload: { slug: string; quote: string; note?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      flashcards: {
        decks: () => Promise<Array<{ deck: string; count: number; due: number }>>;
        due: (deck: string) => Promise<Array<{ id: number; deck: string; front: string; back: string; dueAt: string }>>;
        add: (payload: { deck: string; front: string; back: string }) => Promise<any>;
        review: (payload: { id: number; grade: number }) => Promise<any>;
      };
      contentVersions: {
        list: () => Promise<Array<{ id: number; version: string; source: string; createdAt: string }>>;
        latest: () => Promise<null | { id: number; version: string; source: string; createdAt: string }>;
      };
      pdfs: {
        list: () => Promise<Array<{ id: number; title: string; filePath: string; tags: string[]; addedAt: string }>>;
        import: () => Promise<null | { id: number; title: string; filePath: string; tags: string[]; addedAt: string }>;
        setTags: (payload: { id: number; tags: string[] }) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      paths: {
        list: () => Promise<Array<{ id: number; slug: string; title: string; description: string }>>;
        get: (idOrSlug: number | string) => Promise<null | { id: number; slug: string; title: string; description: string; steps: Array<{ id: number; stepIndex: number; title: string; articleSlug: string | null; minutes: number | null; materials: string[]; progress: { done: number; doneAt: string | null } }> }>;
        setDone: (payload: { pathId: number; stepId: number; done: boolean }) => Promise<any>;
      };
      water: {
        containersList: () => Promise<any[]>;
        containersUpsert: (c: any) => Promise<any>;
        containersRemove: (id: number) => Promise<any>;
        batchesList: () => Promise<any[]>;
        batchesAdd: (b: any) => Promise<any>;
        batchesRemove: (id: number) => Promise<any>;
      };
      fuel: {
        list: () => Promise<any[]>;
        upsert: (f: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      par: {
        list: () => Promise<any[]>;
        upsert: (p: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      alerts: {
        get: () => Promise<{ parAlerts: any[]; expiringSoon: any[] }>;
      };
      pantry: {
        list: () => Promise<any[]>;
        upsert: (p: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
        useNext: (limit?: number) => Promise<any[]>;
      };
      maintenance: {
        list: () => Promise<any[]>;
        add: (payload: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      radio: {
        list: () => Promise<any[]>;
        add: (payload: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };
      power: {
        profilesList: () => Promise<any[]>;
        profilesUpsert: (p: any) => Promise<any>;
        profilesRemove: (id: number) => Promise<any>;
        loadsList: (profileId: number) => Promise<any[]>;
        loadsUpsert: (l: any) => Promise<any>;
        loadsRemove: (id: number) => Promise<any>;
      };

      inventory: {
        list: () => Promise<any[]>;
        upsert: (item: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };

      packs: {
        list: () => Promise<Array<{ id: number; name: string; notes: string; createdAt?: string; updatedAt?: string }>>;
        upsert: (payload: { id?: number; name: string; notes?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
        items: (packId: number) => Promise<Array<{ id: number; packId: number; inventoryId: number | null; name: string; qty: number; unit: string; notes: string; createdAt: string; updatedAt: string }>>;
        itemAdd: (payload: { packId: number; inventoryId?: number | null; name?: string; qty: number; unit?: string; notes?: string }) => Promise<any>;
        itemUpdate: (payload: { id: number; inventoryId?: number | null; name: string; qty: number; unit: string; notes?: string }) => Promise<any>;
        itemRemove: (id: number) => Promise<any>;
      };

      recipes: {
        list: () => Promise<Array<{ id: number; name: string; baseServings: number; fuelType: string; fuelUnits: number; fuelUnit: string; cookMinutes: number | null; notes: string; createdAt?: string; updatedAt?: string }>>;
        upsert: (payload: { id?: number; name: string; baseServings: number; fuelType?: string; fuelUnits?: number; fuelUnit?: string; cookMinutes?: number | null; notes?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
        ingredients: (recipeId: number) => Promise<Array<{ id: number; recipeId: number; inventoryId: number | null; name: string; qty: number; unit: string; optional: number; notes: string; createdAt: string; updatedAt: string }>>;
        ingredientAdd: (payload: { recipeId: number; inventoryId?: number | null; name?: string; qty: number; unit?: string; optional?: boolean; notes?: string }) => Promise<any>;
        ingredientUpdate: (payload: { id: number; inventoryId?: number | null; name: string; qty: number; unit: string; optional?: boolean; notes?: string }) => Promise<any>;
        ingredientRemove: (id: number) => Promise<any>;
      };

      planting: {
        profilesList: () => Promise<Array<{ id: number; name: string; lastFrost: string | null; firstFrost: string | null; createdAt?: string; updatedAt?: string }>>;
        profilesUpsert: (p: { id?: number; name: string; lastFrost: string | null; firstFrost: string | null }) => Promise<any>;
        profilesRemove: (id: number) => Promise<any>;
        selectedList: (profileId: number) => Promise<Array<{ id: number; profileId: number; cropKey: string; overrides: any; createdAt: string; updatedAt: string }>>;
        selectedSet: (payload: { profileId: number; cropKey: string; overrides: any }) => Promise<any>;
        selectedRemove: (payload: { profileId: number; cropKey: string }) => Promise<any>;

        frostPresetsList: (q?: string) => Promise<Array<{ id: number; label: string; lastFrost: string; firstFrost: string; createdAt: string }>>;
        frostPresetsAdd: (payload: { label: string; lastFrost: string; firstFrost: string }) => Promise<any>;
        frostPresetsRemove: (id: number) => Promise<any>;

        bedPlanGet: (profileId: number) => Promise<null | { id: number; profileId: number; name: string; rows: number; cols: number; createdAt: string; updatedAt: string }>;
        bedPlanUpsert: (payload: { profileId: number; name: string; rows: number; cols: number }) => Promise<any>;
        bedCellsList: (profileId: number) => Promise<Array<{ id: number; profileId: number; r: number; c: number; cropKey: string | null; note: string; updatedAt: string }>>;
        bedCellSet: (payload: { profileId: number; r: number; c: number; cropKey: string | null; note?: string }) => Promise<any>;
        bedCellsClear: (profileId: number) => Promise<any>;
      };
      checklists: {
        list: () => Promise<any[]>;
        create: (name: string) => Promise<any>;
        rename: (payload: { checklistId: number; name: string }) => Promise<any>;
        addItem: (payload: { checklistId: number; text: string }) => Promise<any>;
        toggleItem: (payload: { itemId: number; done: boolean }) => Promise<any>;
        removeItem: (payload: { itemId: number }) => Promise<any>;
      };
      forage: {
        list: () => Promise<Array<{ id: number; name: string; category: string; location: string; lat: number | null; lon: number | null; mapMarkerId?: number | null; date: string; season: string; qty: number | null; unit: string; notes: string; createdAt: string }>>;
        add: (payload: { name: string; category?: string; location?: string; lat?: number | null; lon?: number | null; mapMarkerId?: number | null; date?: string; season?: string; qty?: number | null; unit?: string; notes?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };

      livestock: {
        list: () => Promise<Array<{ id: number; species: string; breed: string; count: number; location: string; lat: number | null; lon: number | null; mapMarkerId?: number | null; acquiredAt: string; avgAgeDays: number | null; notes: string; updatedAt: string }>>;
        upsert: (payload: { id?: number; species: string; breed?: string; count: number; location?: string; lat?: number | null; lon?: number | null; mapMarkerId?: number | null; acquiredAt: string; avgAgeDays?: number | null; notes?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };

      notes: {
        list: () => Promise<any[]>;
        upsert: (note: any) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };

      repairParts: {
        list: () => Promise<Array<{ id: number; name: string; category: string; qty: number; minQty: number; partNumber: string; compatibleWith: string; location: string; priority: string; notes: string; updatedAt: string }>>;
        upsert: (payload: { id?: number; name: string; category?: string; qty?: number; minQty?: number; partNumber?: string; compatibleWith?: string; location?: string; priority?: string; notes?: string }) => Promise<any>;
        remove: (id: number) => Promise<any>;
      };

      wifi: {
        credentialsList: () => Promise<Array<{ id: number; ssid: string; password: string; security: string; location: string; notes: string; createdAt: string; updatedAt: string }>>;
        credentialsUpsert: (payload: { id?: number; ssid: string; password?: string; security?: string; location?: string; notes?: string }) => Promise<any>;
        credentialsRemove: (id: number) => Promise<any>;
        scan: () => Promise<Array<{ ssid: string; bssid: string; mac: string; channel: number; frequency: number; signal_level: number; quality: number; security: string; mode: string }> | { error: string }>;
      };

      illness: {
        casesList: () => Promise<Array<{ id: number; personName: string; ageGroup: string; condition: string; onsetDate: string; status: string; isolationStart: string | null; isolationEnd: string | null; isolationLocation: string; notes: string; createdAt: string; updatedAt: string }>>;
        casesGet: (id: number) => Promise<{ id: number; personName: string; ageGroup: string; condition: string; onsetDate: string; status: string; isolationStart: string | null; isolationEnd: string | null; isolationLocation: string; notes: string; createdAt: string; updatedAt: string } | null>;
        casesUpsert: (payload: { id?: number; personName: string; ageGroup?: string; condition?: string; onsetDate?: string; status?: string; isolationStart?: string | null; isolationEnd?: string | null; isolationLocation?: string; notes?: string }) => Promise<any>;
        casesRemove: (id: number) => Promise<any>;
        eventsList: (caseId: number) => Promise<Array<{ id: number; caseId: number; eventType: string; description: string; severity: string; observedAt: string; notes: string; createdAt: string }>>;
        eventsAdd: (payload: { caseId: number; eventType?: string; description: string; severity?: string; observedAt?: string; notes?: string }) => Promise<any>;
        eventsRemove: (id: number) => Promise<any>;
        tasksList: (caseId: number) => Promise<Array<{ id: number; caseId: number; task: string; done: number; completedAt: string | null; createdAt: string }>>;
        tasksAdd: (payload: { caseId: number; task: string }) => Promise<any>;
        tasksToggle: (payload: { id: number; done: boolean }) => Promise<any>;
        tasksRemove: (id: number) => Promise<any>;
        tasksSeedDefaults: (caseId: number) => Promise<{ caseId: number; count: number }>;
      };
    };
  }
}
