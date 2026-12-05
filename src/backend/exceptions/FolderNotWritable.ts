// The folder can not be written (e.g. the disk refuses it), so its files can not be deleted
export class FolderNotWritable extends Error {
}

// the disk refuses to write to the folder (e.g. a read-only mount)
export const NOT_WRITABLE = ['EACCES', 'EPERM', 'EROFS'];
