interface Item {
  id?: string;
}
export abstract class ToolComponent<T extends Item> {
  items: T[] = [];
  addItem(item: T | T[]) {
    try {
      if (Array.isArray(item)) {
        const newItems = item.filter((x) => {
          if (x.id) {
            const hasItem = this.items.some((y) => y.id === x.id);
            if (hasItem) {
              return false;
            }
            return true;
          }
          return true;
        });
        this.items = [...this.items, ...newItems];
      } else {
        if (item.id) {
          const hasItem = this.items.some((x) => x.id === item.id);
          if (hasItem) {
            return;
          }
        }
        this.items = [...this.items, item];
      }
    } catch (error) {
      console.error('Error', error);
    }
  }
}
