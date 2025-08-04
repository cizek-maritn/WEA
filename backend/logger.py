''' File for defining a logger '''

from logging.config import dictConfig
import logging

LOG_CNF = ({
    'version': 1,
    'formatters': {
        'default': {
            'format': '[%(asctime)s] %(levelname)s in %(module)s: %(message)s',
        },
        'error': {
            'format': '[%(asctime)s] %(levelname)s: %(message)s'
        }
    },
    'handlers': {
        'file': {
            'class': 'logging.handlers.RotatingFileHandler',
            'filename': './logs/logs.txt',
            'formatter': 'default',
            'level': 'INFO',
            'maxBytes': 5*1024*1024, #5 MB max file size
            'backupCount': 5, #Keep 5 other files
        },
        'error_file': {
            'class': 'logging.handlers.RotatingFileHandler',
            'filename': './logs/error.txt',
            'formatter': 'error',
            'level': 'ERROR',
            'maxBytes': 5*1024*1024,
            'backupCount': 5,
        }
    },
    'root': {
        'level': 'INFO',
        'handlers': ['file', 'error_file']
    }
})


dictConfig(LOG_CNF)
logger = logging.getLogger('app')
logger.info('Flask app started')

def getLogger():
    '''
    pylint chce abych i sem dal dokumentaci

    takže tady je

    jmenuje se to getLogger() a vrací to logger
    '''
    return logger
