from .user import db

class Currency(db.Model):
    """
    Represents a currency in the system.
    """
    __tablename__ = 'currencies'

    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(10), unique=True, nullable=False)
    name = db.Column(db.String(50), unique=True, nullable=False)
    symbol = db.Column(db.String(10), nullable=False)
    exchange_rate = db.Column(db.Float, nullable=False, comment="Rate against the default currency")
    is_default = db.Column(db.Boolean, default=False, nullable=False)

    def to_dict(self):
        """
        Serializes the Currency object to a dictionary.
        """
        return {
            'id': self.id,
            'code': self.code,
            'name': self.name,
            'symbol': self.symbol,
            'exchange_rate': self.exchange_rate,
            'is_default': self.is_default
        }