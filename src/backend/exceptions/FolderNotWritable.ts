// The upload may not save to the folder at all (e.g. upload is not enabled there, or the disk refuses it)
export class FolderNotWritable extends Error {
}

// the disk refuses to write to the folder (e.g. a read-only mount)
export const NOT_WRITABLE = ['EACCES', 'EPERM', 'EROFS'];
