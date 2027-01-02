import { Dialog, Drawer, Popover, Toast } from '@box-ui/react';

// В каталоге показываем содержимое окна в масштабе, не вызывая showModal() и не блокируя страницу.
const previewCSS = `
  .sb-overlay-preview { width: 100%; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; }
  .sb-overlay-preview > dialog.box-overlay, .sb-overlay-preview > .box-popover {
    position: static;
    display: block;
    inset: auto;
    margin: 0;
    max-width: 100%;
  }
  .sb-overlay-preview > dialog.box-dialog { zoom: .64; }
  .sb-overlay-preview > dialog.box-drawer { zoom: .5; width: 280px; height: 208px; }
  .sb-overlay-preview > .box-button { display: none; }
`;
export function OverlayPreview({ kind }: { kind: 'Dialog' | 'Drawer' | 'Popover' | 'Toast' }) {
  const modal = { open: false, onOpenChange: () => {} };
  return (
    <div className="sb-overlay-preview">
      <style href="box-overlay-preview" precedence="component">
        {previewCSS}
      </style>
      {kind === 'Dialog' && (
        <Dialog
          {...modal}
          size="s"
          title="Сохранить изменения?"
          description="Настройки применятся сразу."
          cancelLabel="Отмена"
          actionLabel="Сохранить"
        />
      )}
      {kind === 'Drawer' && (
        <Drawer {...modal} title="Фильтры" description="Категория и дата" actionLabel="Применить" />
      )}
      {kind === 'Popover' && <Popover title="Доступ" description="Только для команды" triggerLabel="Подробнее" />}
      {kind === 'Toast' && <Toast description="Сохранено" actionLabel="Отменить" />}
    </div>
  );
}
